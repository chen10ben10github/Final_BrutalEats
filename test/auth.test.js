import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import test from 'node:test';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { allowRoles, createToken } from '../middleware/auth.js';

test('users hash passwords, default to customer, and never serialize password hashes', async () => {
  const user = new User({ name: 'Test User', email: 'test@example.com' });
  await user.setPassword('correct-horse-battery');

  assert.equal(user.role, 'customer');
  assert.notEqual(user.passwordHash, 'correct-horse-battery');
  assert.equal(await user.checkPassword('correct-horse-battery'), true);
  assert.equal(await user.checkPassword('wrong-password'), false);
  assert.equal(Object.hasOwn(user.toJSON(), 'passwordHash'), false);
});

test('auth tokens carry the user id and role guards reject unauthorized roles', () => {
  const previousSecret = process.env.JWT_SECRET;
  const secret = randomBytes(48).toString('hex');
  process.env.JWT_SECRET = secret;
  try {
    const user = new User({ name: 'Test User', email: 'test@example.com' });
    const claims = jwt.verify(createToken(user), secret);
    assert.equal(claims.sub, String(user._id));

    assert.throws(() => allowRoles('staff')({ user: { role: 'customer' } }, {}, () => {}), {
      statusCode: 403,
    });
    let called = false;
    allowRoles('staff')({ user: { role: 'staff' } }, {}, () => { called = true; });
    assert.equal(called, true);
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
});
