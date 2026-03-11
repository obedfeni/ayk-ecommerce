import { Hono } from 'hono';
import { verify } from 'hono/jwt';
import { uploadToCloudinary } from '../utils/cloudinary';
import type { Bindings } from '../index';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

const app = new Hono<{ Bindings: Bindings }>();

app.post('/', async c => {
  const auth = c.req.header('Authorization');
  if (!auth?.startsWith('Bearer ')) return c.json({ error: 'Unauthorized' }, 401);
  try { await verify(auth.slice(7), c.env.JWT_SECRET); } catch { return c.json({ error: 'Invalid token' }, 401); }

  const form = await c.req.formData();
  const file = form.get('file') as File | null;
  const filename = form.get('filename') as string | null;

  if (!file || !filename) return c.json({ error: 'Missing file or filename' }, 400);
  if (!ALLOWED_TYPES.includes(file.type)) return c.json({ error: `Invalid file type. Allowed: ${ALLOWED_TYPES.join(', ')}` }, 400);
  if (file.size > MAX_SIZE) return c.json({ error: 'File too large. Max 5MB.' }, 400);

  try {
    const arr = await file.arrayBuffer();
    const b64 = btoa(String.fromCharCode(...new Uint8Array(arr)));
    const dataUri = `data:${file.type};base64,${b64}`;
    const clean = filename.replace(/[^a-zA-Z0-9_-]/g, '_');
    const publicId = `ayk/${clean}_${Date.now()}`;

    const result = await uploadToCloudinary(dataUri, publicId, {
      cloudName: c.env.CLOUDINARY_CLOUD_NAME,
      apiKey: c.env.CLOUDINARY_API_KEY,
      apiSecret: c.env.CLOUDINARY_API_SECRET,
    });

    return c.json({ success: true, data: { url: result.url, publicId: result.publicId } });
  } catch (e) {
    console.error('Upload error:', e);
    return c.json({ error: 'Upload failed. Please try again.' }, 500);
  }
});

export default app;
