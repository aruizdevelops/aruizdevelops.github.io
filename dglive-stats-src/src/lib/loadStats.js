import { isPermissionDenied } from './authGuard.js';
import { readStats } from './stats.js';

export async function loadUsageStats(client) {
  let week;
  let month;
  try {
    [week, month] = await Promise.all([
      client.rpc('admin_usage_stats', { p_days: 7 }),
      client.rpc('admin_usage_stats', { p_days: 30 }),
    ]);
  } catch {
    return { denied: false, failed: true, byDays: { 7: null, 30: null } };
  }

  if (isPermissionDenied(week && week.error) || isPermissionDenied(month && month.error)) {
    return { denied: true, failed: false, byDays: { 7: null, 30: null } };
  }

  const byDays = {
    7: week && !week.error ? readStats(week.data) : null,
    30: month && !month.error ? readStats(month.data) : null,
  };
  const failed = Boolean(
    (week && week.error) ||
      (month && month.error) ||
      !byDays[7] ||
      !byDays[30]
  );

  return { denied: false, failed, byDays };
}
