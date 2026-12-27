import { Hono } from 'hono';
import { sValidator } from '@hono/standard-validator';
import { auth } from '../../auth';
import { authMiddleware, type AuthVars } from '../../middleware/auth.middleware';
import { addAllowedEmailSchema, banUserSchema } from './admin.schema';
import * as adminService from './admin.service';

const app = new Hono<{ Variables: AuthVars }>();

app.use('*', authMiddleware);

app.use('*', async (c, next) => {
  const roles = c.get('user').role?.split(',') ?? [];
  if (!roles.includes('admin')) return c.json({ error: 'Forbidden' }, 403);
  await next();
});

app.get('/allowlist', async (c) => {
  const rows = await adminService.listAllowedEmails();
  return c.json({ data: rows });
});

app.post('/allowlist', sValidator('json', addAllowedEmailSchema), async (c) => {
  const created = await adminService.addAllowedEmail(c.req.valid('json').email);
  if (!created) return c.json({ error: 'Email already in allowlist' }, 409);
  return c.json(created, 201);
});

app.delete('/allowlist/:id', async (c) => {
  const deleted = await adminService.removeAllowedEmail(c.req.param('id'));
  if (!deleted) return c.json({ error: 'Not found' }, 404);
  return c.json({ data: true });
});

app.get('/users', async (c) => {
  const rows = await adminService.listUsers();
  return c.json({ data: rows });
});

app.post('/users/:id/ban', sValidator('json', banUserSchema), async (c) => {
  const userId = c.req.param('id');
  if (userId === c.get('user').id) return c.json({ error: 'Cannot ban yourself' }, 400);
  const target = await adminService.getUserById(userId);
  if (!target) return c.json({ error: 'Not found' }, 404);
  await auth.api.banUser({
    body: { userId, banReason: c.req.valid('json').reason },
    headers: c.req.raw.headers,
  });
  return c.json(await adminService.getUserById(userId));
});

app.post('/users/:id/unban', async (c) => {
  const userId = c.req.param('id');
  const target = await adminService.getUserById(userId);
  if (!target) return c.json({ error: 'Not found' }, 404);
  await auth.api.unbanUser({
    body: { userId },
    headers: c.req.raw.headers,
  });
  return c.json(await adminService.getUserById(userId));
});

export default app;
