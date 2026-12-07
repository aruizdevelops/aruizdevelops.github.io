const LABELS = {
  active_users: 'Active players',
  new_profiles: 'New profiles',
  rounds_started: 'Rounds started',
  rounds_finished: 'Rounds finished',
  skins_rounds: 'Skins rounds',
  hole_scores: 'Hole scores',
  reactions: 'Reactions',
  friend_requests: 'Friend requests',
  courses_added: 'Courses added',
  hole_pins_added: 'Pins added',
  hole_pins_edited: 'Pins edited',
  distances_set: 'Distances set',
  hole_photos: 'Hole photos',
  profiles: 'Profiles',
  profiles_with_photo: 'Profiles with photo',
  rounds: 'Rounds',
  friendships: 'Friendships',
  courses: 'Courses',
  hole_pins: 'Hole pins',
};

const WINDOW_ORDER = [
  'active_users',
  'new_profiles',
  'rounds_started',
  'rounds_finished',
  'skins_rounds',
  'hole_scores',
  'reactions',
  'friend_requests',
  'courses_added',
  'hole_pins_added',
  'hole_pins_edited',
  'distances_set',
  'hole_photos',
];

const TOTAL_ORDER = [
  'profiles',
  'profiles_with_photo',
  'rounds',
  'rounds_finished',
  'hole_scores',
  'reactions',
  'friendships',
  'courses',
  'hole_pins',
  'hole_photos',
];

const PII_KEY = /(email|e-mail|user_id|userid|uuid|phone|full_name|display_name|username|token|password|(^|_)id$)/i;

const TOTAL_KEYS = ['totals', 'all_time', 'lifetime', 'allTime'];
const WINDOW_KEYS = ['window', 'period'];

export function labelFor(key) {
  if (Object.prototype.hasOwnProperty.call(LABELS, key)) return LABELS[key];
  return String(key)
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function isCount(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

export function formatCount(value) {
  return new Intl.NumberFormat('en-US').format(value);
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function numericEntries(obj) {
  if (!isPlainObject(obj)) return [];
  return Object.keys(obj)
    .filter((key) => isCount(obj[key]) && !PII_KEY.test(key))
    .map((key) => [key, obj[key]]);
}

export function safeEventKey(key) {
  if (typeof key !== 'string') return false;
  if (key.length < 1 || key.length > 80) return false;
  if (key.includes('@') || key.includes('://')) return false;
  if (/[\r\n]/.test(key)) return false;
  if (/^[0-9a-f]{8}-[0-9a-f-]{20,}$/i.test(key)) return false;
  if (/^\d{6,}$/.test(key)) return false;
  if (PII_KEY.test(key)) return false;
  return true;
}

function findObject(root, keys) {
  for (const key of keys) {
    if (isPlainObject(root[key])) return root[key];
  }
  return null;
}

function sortByOrder(entries, order) {
  const rank = new Map(order.map((key, index) => [key, index]));
  return [...entries].sort((a, b) => {
    const ra = rank.has(a[0]) ? rank.get(a[0]) : order.length;
    const rb = rank.has(b[0]) ? rank.get(b[0]) : order.length;
    if (ra !== rb) return ra - rb;
    return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
  });
}

export function unwrapPayload(data) {
  if (Array.isArray(data)) {
    if (data.length === 1 && isPlainObject(data[0])) return data[0];
    return null;
  }
  if (isPlainObject(data)) return data;
  return null;
}

function findEvents(root, windowObj) {
  if (windowObj && isPlainObject(windowObj.events)) return windowObj.events;
  if (isPlainObject(root.events)) return root.events;
  return {};
}

export function readStats(payload) {
  const root = unwrapPayload(payload);
  if (!root) return null;

  const totalsObj = findObject(root, TOTAL_KEYS);
  let windowObj = findObject(root, WINDOW_KEYS);
  if (!windowObj) {
    const nestedKey = Object.keys(root).find((key) => {
      if (TOTAL_KEYS.includes(key) || key === 'events') return false;
      return numericEntries(root[key]).length > 0;
    });
    if (nestedKey) windowObj = root[nestedKey];
  }

  const seen = new Set();
  const windowEntries = [];
  const add = (key, value) => {
    if (seen.has(key) || !isCount(value)) return;
    if (key === 'window_days' || key === 'p_days') return;
    if (PII_KEY.test(key)) return;
    seen.add(key);
    windowEntries.push([key, value]);
  };

  if (isCount(root.active_users)) add('active_users', root.active_users);
  if (windowObj) {
    for (const [key, value] of numericEntries(windowObj)) add(key, value);
  } else {
    for (const [key, value] of numericEntries(root)) add(key, value);
  }

  const eventsObj = findEvents(root, windowObj);
  const events = Object.keys(eventsObj)
    .filter((key) => safeEventKey(key) && isCount(eventsObj[key]))
    .map((key) => [key, eventsObj[key]])
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

  const reserved = new Set([...TOTAL_KEYS, ...WINDOW_KEYS, 'events']);
  const extra = [];
  for (const key of Object.keys(root)) {
    if (reserved.has(key)) continue;
    if (windowObj && root[key] === windowObj) continue;
    if (!isPlainObject(root[key])) continue;
    const entries = numericEntries(root[key]).filter(([entryKey]) => entryKey !== 'events');
    if (entries.length > 0) {
      extra.push({ id: key, entries: sortByOrder(entries, WINDOW_ORDER) });
    }
  }

  const windowDays = isCount(root.window_days)
    ? root.window_days
    : windowObj && isCount(windowObj.window_days)
      ? windowObj.window_days
      : null;

  return {
    windowDays,
    windowEntries: sortByOrder(windowEntries, WINDOW_ORDER),
    totalEntries: sortByOrder(totalsObj ? numericEntries(totalsObj) : [], TOTAL_ORDER),
    events,
    extra,
  };
}
