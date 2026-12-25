import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import test from 'node:test';
import { signInLimiter } from '../routes/authRoutes.js';

test('sign-in limiter rejects the eleventh failed attempt in its window', async (t) => {
  const app = express();
  app.post('/sign-in', signInLimiter, (_req, res) => {
    res.status(401).json({ success: false, error: 'Email or password is incorrect' });
  });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const address = server.address();
  const url = `http://127.0.0.1:${address.port}/sign-in`;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const response = await fetch(url, { method: 'POST' });
    assert.equal(response.status, 401);
  }

  const limited = await fetch(url, { method: 'POST' });
  assert.equal(limited.status, 429);
  assert.deepEqual(await limited.json(), {
    success: false,
    error: 'Too many sign-in attempts. Try again in 15 minutes',
  });
});
