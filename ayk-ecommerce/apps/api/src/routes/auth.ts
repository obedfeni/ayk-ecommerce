import { Hono } from 'hono';
import { setCookie, deleteCookie } from 'hono/cookie';
import { sign, verify } from 'hono/jwt';
import type { Bindings } from '../index';

const app = new Hono<{ Bindings: Bindings }>();

app.post('/login', async c => {
  const { username, password, csrfToken } = await c.req.json();

  if (!username || !password) return c.json({ error: 'Missing credentials' }, 400);
  if (username !== c.env.ADMIN_USERNAME) return c.json({ error: 'Invalid credentials' }, 401);

  // Compare password — replace with bcrypt in production
  const isValid = password === c.env.ADMIN_PASSWORD_HASH;
  if (!isValid) return c.json({ error: 'Invalid credentials' }, 401);

  const token = await sign(
    { username, exp: Math.floor(Date.now() / 1000) + 86400 },
    c.env.JWT_SECRET
  );

  if (csrfToken) {
    setCookie(c, 'csrf', csrfToken, { httpOnly: true, secure: true, sameSite: 'Strict', maxAge: 86400 });
  }

  return c.json({ success: true, data: { token, username } });
});

app.post('/logout', c => {
  deleteCookie(c, 'csrf');
  return c.json({ success: true });
});

app.get('/verify', async c => {
  const auth = c.req.header('Authorization');
  if (!auth?.startsWith('Bearer ')) return c.json({ error: 'No token provided' }, 401);
  try {
    const payload = await verify(auth.slice(7), c.env.JWT_SECRET);
    return c.json({ success: true, data: payload });
  } catch {
    return c.json({ error: 'Invalid or expired token' }, 401);
  }
});

export default app;
