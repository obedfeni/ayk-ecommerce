import { Hono } from 'hono';
import { verify } from 'hono/jwt';
import { z } from 'zod';
import { getSheet, parseVariants, serializeVariants } from '../utils/sheets';
import type { Bindings } from '../index';

const schema = z.object({
  name: z.string().min(2),
  price: z.number().positive(),
  stock: z.number().int().min(0),
  description: z.string().optional().default(''),
  category: z.string().optional().default(''),
  images: z.array(z.string()).max(3).default([]),
  variants: z.array(z.object({ name: z.string(), price: z.number() })).default([]),
});

const requireAuth = async (authHeader: string | undefined, jwtSecret: string) => {
  if (!authHeader?.startsWith('Bearer ')) throw new Error('Unauthorized');
  await verify(authHeader.slice(7), jwtSecret);
};

const app = new Hono<{ Bindings: Bindings }>();

app.get('/', async c => {
  try {
    const cached = await c.env.KV.get('products');
    if (cached) {
      c.header('Cache-Control', 'public, max-age=300');
      c.header('X-Cache', 'HIT');
      return c.json(JSON.parse(cached));
    }
    const doc = await getSheet(c.env.GOOGLE_SERVICE_ACCOUNT);
    const sheet = doc.sheetsByTitle['products'];
    if (!sheet) return c.json({ error: 'Products sheet not found' }, 500);
    const rows = await sheet.getRows();
    const products = rows.map((r, i) => ({
      id: Number(r.get('id')) || i + 1,
      name: r.get('name') || '',
      price: Number(r.get('price')) || 0,
      stock: Number(r.get('stock')) || 0,
      image1: r.get('image1') || '',
      image2: r.get('image2') || '',
      image3: r.get('image3') || '',
      description: r.get('description') || '',
      category: r.get('category') || 'Jewelry',
      status: r.get('status') || 'Out of Stock',
      variants: parseVariants(r.get('variants') || ''),
    }));
    const response = { success: true, data: products };
    await c.env.KV.put('products', JSON.stringify(response), { expirationTtl: 300 });
    c.header('Cache-Control', 'public, max-age=300');
    return c.json(response);
  } catch (e) {
    console.error('Products GET error:', e);
    return c.json({ error: 'Failed to load products' }, 500);
  }
});

app.post('/', async c => {
  try { await requireAuth(c.req.header('Authorization'), c.env.JWT_SECRET); }
  catch { return c.json({ error: 'Unauthorized' }, 401); }

  const body = await c.req.json();
  const result = schema.safeParse(body);
  if (!result.success) return c.json({ error: 'Invalid data', details: result.error.flatten() }, 400);

  try {
    const doc = await getSheet(c.env.GOOGLE_SERVICE_ACCOUNT);
    const sheet = doc.sheetsByTitle['products'];
    const rows = await sheet.getRows();
    const newId = Math.max(...rows.map(r => Number(r.get('id') || 0)), 0) + 1;
    await sheet.addRow({
      id: newId, name: result.data.name, price: result.data.price, stock: result.data.stock,
      image1: result.data.images[0] || '', image2: result.data.images[1] || '', image3: result.data.images[2] || '',
      description: result.data.description, category: result.data.category,
      status: result.data.stock > 0 ? 'In Stock' : 'Out of Stock',
      variants: serializeVariants(result.data.variants),
    });
    await c.env.KV.delete('products');
    return c.json({ success: true, data: { id: newId } });
  } catch (e) {
    console.error('Product create error:', e);
    return c.json({ error: 'Failed to create product' }, 500);
  }
});

app.delete('/:id', async c => {
  try { await requireAuth(c.req.header('Authorization'), c.env.JWT_SECRET); }
  catch { return c.json({ error: 'Unauthorized' }, 401); }

  const id = Number(c.req.param('id'));
  try {
    const doc = await getSheet(c.env.GOOGLE_SERVICE_ACCOUNT);
    const sheet = doc.sheetsByTitle['products'];
    const rows = await sheet.getRows();
    const rowIndex = rows.findIndex(r => Number(r.get('id')) === id);
    if (rowIndex === -1) return c.json({ error: 'Product not found' }, 404);
    await rows[rowIndex].delete();
    await c.env.KV.delete('products');
    return c.json({ success: true });
  } catch (e) {
    return c.json({ error: 'Failed to delete product' }, 500);
  }
});

export default app;
