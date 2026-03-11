import type { MiddlewareHandler } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';

export const securityMiddleware: MiddlewareHandler = async (c, next) => {
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('X-XSS-Protection', '1; mode=block');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');

  const ip = c.req.header('CF-Connecting-IP') || 'unknown';
  const path = c.req.path;
  const isAuth = path.includes('/auth/login');
  const limit = isAuth ? 5 : 100;
  const window = isAuth ? 300 : 60;
  const key = `rl:${ip}:${path.split('/')[1] || 'root'}`;

  try {
    const curr = await c.env.KV.get(key);
    const count = curr ? parseInt(curr) : 0;
    if (count >= limit) return c.json({ error: 'Rate limit exceeded. Please wait.' }, 429);
    await c.env.KV.put(key, String(count + 1), { expirationTtl: window });
  } catch (e) {
    // KV failure should not block requests in dev
    console.warn('KV rate limit check failed:', e);
  }

  // CSRF check for mutating requests (except login which establishes the token)
  if (['POST','PUT','DELETE','PATCH'].includes(c.req.method) && !isAuth) {
    const csrf = c.req.header('X-CSRF-Token');
    const cookie = getCookie(c, 'csrf');
    if (!csrf || csrf !== cookie) return c.json({ error: 'Invalid CSRF token' }, 403);
  }

  await next();
};
