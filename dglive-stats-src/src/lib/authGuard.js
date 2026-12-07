export const MAX_ATTEMPTS = 5;
export const LOCK_MS = 60 * 1000;
export const IDLE_MS = 30 * 60 * 1000;

export const FAIL_KEY = 'dglive-stats-failed-attempts';
export const LOCK_KEY = 'dglive-stats-lock-until';

export function nextFailureState(count, now, max = MAX_ATTEMPTS, lockMs = LOCK_MS) {
  const safeCount = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  const next = safeCount + 1;
  if (next >= max) {
    return { count: 0, lockUntil: now + lockMs };
  }
  return { count: next, lockUntil: 0 };
}

export function lockRemainingMs(lockUntil, now) {
  if (!Number.isFinite(lockUntil) || !Number.isFinite(now)) return 0;
  const left = lockUntil - now;
  return left > 0 ? left : 0;
}

export function idleExpired(lastActivity, now, idleMs = IDLE_MS) {
  if (!Number.isFinite(lastActivity) || !Number.isFinite(now)) return false;
  return now - lastActivity >= idleMs;
}

export function isPermissionDenied(error) {
  if (!error || typeof error !== 'object') return false;
  if (String(error.code || '') === '42501') return true;
  const message = typeof error.message === 'string' ? error.message : '';
  return /permission denied/i.test(message);
}
