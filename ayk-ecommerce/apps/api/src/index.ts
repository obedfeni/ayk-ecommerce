import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import auth from './routes/auth';
import products from './routes/products';
import orders from './routes/orders';
import upload from './routes/upload';
import { securityMiddleware } from './middleware/security';

export type Bindings = {
  GOOGLE_SERVICE_ACCOUNT: string;
  CLOUDINARY_CLOUD_NAME: string;
  CLOUDINARY_API_KEY: string;
  CLOUDINARY_API_SECRET: string;
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD_HASH: string;
  JWT_SECRET: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  ENVIRONMENT?: string;
  KV: KVNamespace;
};

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', logger());

app.use('*', cors({
  origin: (origin, c) => {
    const allowed = [
      c.env.ENVIRONMENT === 'development' ? 'http://localhost:3000' : '',
      'https://yourdomain.com',
      'https://www.yourdomain.com',
    ].filter(Boolean);
    return allowed.includes(origin || '') ? origin : (allowed[0] || '');
  },
  credentials: true,
  allowMethods: ['GET','POST','PUT','DELETE','PATCH','OPTIONS'],
  allowHeaders: ['Content-Type','Authorization','X-CSRF-Token'],
}));

app.use('*', securityMiddleware);

app.get('/health', c => c.json({ status: 'ok', time: new Date().toISOString() }));
app.route('/auth', auth);
app.route('/products', products);
app.route('/orders', orders);
app.route('/upload', upload);

app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'Internal error', message: c.env.ENVIRONMENT === 'development' ? err.message : 'Something went wrong' }, 500);
});

export default app;
