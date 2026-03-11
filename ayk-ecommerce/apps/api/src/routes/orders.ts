import { Hono } from 'hono';
import { verify } from 'hono/jwt';
import { z } from 'zod';
import { getSheet } from '../utils/sheets';
import type { Bindings } from '../index';

const schema = z.object({
  customerName: z.string().min(2).max(100),
  phone: z.string().regex(/^(0)(20|23|24|25|26|27|28|50|54|55|56|57|59)\d{7}$/, 'Invalid Ghana phone number'),
  location: z.string().min(2).max(200),
  items: z.array(z.object({
    productId: z.number(),
    productName: z.string(),
    variant: z.string(),
    quantity: z.number().int().min(1).max(50),
    unitPrice: z.number().positive(),
    image: z.string(),
  })).min(1),
});

const generateRef = (productName: string, location: string): string => {
  const pc = productName.slice(0, 3).toUpperCase().padEnd(3, 'X');
  const lc = location.slice(0, 3).toUpperCase().padEnd(3, 'LOC');
  const r = Math.floor(1000 + Math.random() * 9000);
  return `AYK-${pc}-${lc}-${r}`;
};

const app = new Hono<{ Bindings: Bindings }>();

app.get('/', async c => {
  const auth = c.req.header('Authorization');
  if (!auth?.startsWith('Bearer ')) return c.json({ error: 'Unauthorized' }, 401);
  try { await verify(auth.slice(7), c.env.JWT_SECRET); } catch { return c.json({ error: 'Invalid token' }, 401); }

  try {
    const doc = await getSheet(c.env.GOOGLE_SERVICE_ACCOUNT);
    const sheet = doc.sheetsByTitle['orders'];
    if (!sheet) return c.json({ error: 'Orders sheet not found' }, 500);
    const rows = await sheet.getRows();
    const orders = rows.map((r, i) => ({
      id: Number(r.get('id')) || i + 1,
      reference: r.get('reference') || '',
      customerName: r.get('name') || '',
      phone: r.get('phone') || '',
      location: r.get('location') || '',
      amount: Number(r.get('amount')) || 0,
      status: r.get('status') || 'Pending',
      timestamp: r.get('timestamp') || '',
      items: [{ productName: r.get('product_name') || '', variant: r.get('variant') || '', quantity: Number(r.get('quantity')) || 1 }],
    }));
    return c.json({ success: true, data: orders.reverse() }); // newest first
  } catch (e) {
    console.error('Orders GET error:', e);
    return c.json({ error: 'Failed to load orders' }, 500);
  }
});

app.post('/', async c => {
  // Order rate limiting: 3 orders per 15 minutes per IP
  const ip = c.req.header('CF-Connecting-IP') || 'unknown';
  const key = `ol:${ip}`;
  try {
    const curr = await c.env.KV.get(key);
    const cnt = curr ? parseInt(curr) : 0;
    if (cnt >= 3) return c.json({ error: 'Too many orders. Please try again in 15 minutes.' }, 429);
    await c.env.KV.put(key, String(cnt + 1), { expirationTtl: 900 });
  } catch {}

  const body = await c.req.json();
  const result = schema.safeParse(body);
  if (!result.success) return c.json({ error: 'Invalid order data', details: result.error.flatten() }, 400);

  const data = result.data;
  const ref = generateRef(data.items[0].productName, data.location);
  const ts = new Date().toISOString();
  const amount = data.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);

  try {
    const doc = await getSheet(c.env.GOOGLE_SERVICE_ACCOUNT);

    // Save order
    const orderSheet = doc.sheetsByTitle['orders'];
    const orderRows = await orderSheet.getRows();
    const newId = Math.max(...orderRows.map(r => Number(r.get('id') || 0)), 0) + 1;
    await orderSheet.addRow({
      id: newId, name: data.customerName, phone: data.phone, location: data.location,
      product_name: data.items[0].productName, quantity: data.items[0].quantity,
      amount, reference: ref, timestamp: ts, status: 'Pending', variant: data.items[0].variant,
    });

    // Update product stock
    const productSheet = doc.sheetsByTitle['products'];
    const productRows = await productSheet.getRows();
    const productRow = productRows.find(r => Number(r.get('id')) === data.items[0].productId);
    if (productRow) {
      const newStock = Math.max(0, Number(productRow.get('stock')) - data.items[0].quantity);
      productRow.set('stock', newStock);
      productRow.set('status', newStock > 0 ? 'In Stock' : 'Out of Stock');
      await productRow.save();
      await c.env.KV.delete('products'); // Invalidate cache
    }

    // Telegram notification (optional)
    if (c.env.TELEGRAM_BOT_TOKEN && c.env.TELEGRAM_CHAT_ID) {
      c.executionCtx.waitUntil(
        fetch(`https://api.telegram.org/bot${c.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: c.env.TELEGRAM_CHAT_ID,
            text: `🛍️ <b>NEW ORDER</b>\n\n📦 ${data.items[0].productName} (${data.items[0].variant})\n👤 ${data.customerName}\n📱 ${data.phone}\n📍 ${data.location}\n💰 GHS ${amount}\n🔖 ${ref}`,
            parse_mode: 'HTML',
          }),
        })
      );
    }

    return c.json({ success: true, data: { reference: ref, message: 'Order confirmed! We will contact you shortly.' } });
  } catch (e) {
    console.error('Order create error:', e);
    return c.json({ error: 'Failed to create order. Please try again.' }, 500);
  }
});

app.patch('/:id/status', async c => {
  const auth = c.req.header('Authorization');
  if (!auth?.startsWith('Bearer ')) return c.json({ error: 'Unauthorized' }, 401);
  try { await verify(auth.slice(7), c.env.JWT_SECRET); } catch { return c.json({ error: 'Invalid token' }, 401); }

  const id = Number(c.req.param('id'));
  const { status } = await c.req.json();
  const validStatuses = ['Pending', 'Approved', 'Completed', 'Cancelled'];
  if (!validStatuses.includes(status)) return c.json({ error: 'Invalid status' }, 400);

  try {
    const doc = await getSheet(c.env.GOOGLE_SERVICE_ACCOUNT);
    const sheet = doc.sheetsByTitle['orders'];
    const rows = await sheet.getRows();
    const row = rows.find(r => Number(r.get('id')) === id);
    if (!row) return c.json({ error: 'Order not found' }, 404);
    row.set('status', status);
    await row.save();
    return c.json({ success: true });
  } catch (e) {
    return c.json({ error: 'Failed to update order status' }, 500);
  }
});

export default app;
