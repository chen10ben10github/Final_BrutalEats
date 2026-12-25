import assert from 'node:assert/strict';
import test from 'node:test';
import { request } from '../src/services/api.js';

const originalGlobals = {
  fetch: globalThis.fetch,
  sessionStorage: globalThis.sessionStorage,
  window: globalThis.window,
};

function restoreGlobals() {
  for (const [key, value] of Object.entries(originalGlobals)) {
    if (value === undefined) delete globalThis[key];
    else globalThis[key] = value;
  }
}

test('expired bearer tokens are cleared and notify the app on 401', async () => {
  let token = 'expired-token';
  const events = [];
  globalThis.sessionStorage = {
    getItem: () => token,
    removeItem: () => { token = null; },
  };
  globalThis.window = { dispatchEvent: (event) => events.push(event.type) };
  globalThis.fetch = async () => new Response(
    JSON.stringify({ success: false, error: 'Unauthorized' }),
    { status: 401, headers: { 'Content-Type': 'application/json' } },
  );

  try {
    await assert.rejects(request('/api/private'), { status: 401 });
    assert.equal(token, null);
    assert.deepEqual(events, ['brutaleats:unauthorized']);
  } finally {
    restoreGlobals();
  }
});

test('unauthenticated 401 responses do not dispatch an expired-session event', async () => {
  let dispatched = false;
  globalThis.sessionStorage = { getItem: () => null, removeItem: () => assert.fail() };
  globalThis.window = { dispatchEvent: () => { dispatched = true; } };
  globalThis.fetch = async () => new Response(
    JSON.stringify({ success: false, error: 'Unauthorized' }),
    { status: 401, headers: { 'Content-Type': 'application/json' } },
  );

  try {
    await assert.rejects(request('/api/auth/sign-in'), { status: 401 });
    assert.equal(dispatched, false);
  } finally {
    restoreGlobals();
  }
});
