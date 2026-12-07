import assert from 'node:assert/strict';
import test from 'node:test';
import {
  IDLE_MS,
  LOCK_MS,
  idleExpired,
  isPermissionDenied,
  lockRemainingMs,
  nextFailureState,
} from './authGuard.js';
import { loadUsageStats } from './loadStats.js';
import { UNAUTHORIZED_MESSAGE } from './messages.js';

test('locks on the fifth failure and then starts over', () => {
  let count = 0;
  let lockUntil = 0;
  const start = 1_000_000;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    const next = nextFailureState(count, start);
    count = next.count;
    lockUntil = next.lockUntil;
    assert.equal(lockUntil, 0);
    assert.equal(count, attempt);
  }
  const locked = nextFailureState(count, start);
  assert.equal(locked.count, 0);
  assert.equal(locked.lockUntil, start + LOCK_MS);
  assert.equal(lockRemainingMs(locked.lockUntil, start + 1000), LOCK_MS - 1000);
  assert.equal(lockRemainingMs(locked.lockUntil, start + LOCK_MS), 0);
});

test('idle boundary is thirty minutes', () => {
  const start = 50_000;
  assert.equal(idleExpired(start, start + IDLE_MS - 1), false);
  assert.equal(idleExpired(start, start + IDLE_MS), true);
});

test('permission denied is 42501 or that phrase, and nothing else', () => {
  assert.equal(isPermissionDenied({ code: '42501', message: 'nope' }), true);
  assert.equal(isPermissionDenied({ code: 'XX000', message: 'permission denied for function' }), true);
  assert.equal(isPermissionDenied({ code: '28000', message: 'invalid credentials' }), false);
  assert.equal(isPermissionDenied(null), false);
  assert.equal(UNAUTHORIZED_MESSAGE, 'This account is not authorized.');
});

test('loadUsageStats signs the caller out on 42501 and hides other failures', async () => {
  const denied = await loadUsageStats({
    rpc: async () => ({ data: null, error: { code: '42501', message: 'permission denied' } }),
  });
  assert.equal(denied.denied, true);
  assert.equal(JSON.stringify(denied).includes('permission denied'), false);

  const failed = await loadUsageStats({
    rpc: async () => ({ data: null, error: { code: 'XX000', message: 'relation missing from catalog' } }),
  });
  assert.equal(failed.denied, false);
  assert.equal(failed.failed, true);
  assert.equal(JSON.stringify(failed).includes('relation missing'), false);

  const ok = await loadUsageStats({
    rpc: async (_name, args) => ({
      data: {
        window_days: args.p_days,
        active_users: args.p_days,
        window: { events: {} },
        totals: { rounds: args.p_days },
      },
      error: null,
    }),
  });
  assert.equal(ok.failed, false);
  assert.equal(ok.byDays[7].windowDays, 7);
  assert.equal(ok.byDays[30].totalEntries[0][1], 30);
});
