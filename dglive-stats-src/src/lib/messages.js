export const UNAUTHORIZED_MESSAGE = 'This account is not authorized.';
export const STATS_ERROR_MESSAGE = 'Could not load stats. Try again.';
export const SIGN_IN_ERROR_MESSAGE = 'Sign-in failed. Check your email and password.';
export const IDLE_MESSAGE = 'You were signed out after 30 minutes of inactivity.';
export const EMPTY_EVENTS_MESSAGE = 'No in-app events yet';
export const EMPTY_FORM_MESSAGE = 'Enter an email and password.';

export function lockoutMessage(seconds) {
  const shown = Math.max(1, Math.ceil(seconds));
  return `Too many attempts. Try again in ${shown}s.`;
}
