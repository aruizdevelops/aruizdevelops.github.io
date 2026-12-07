import assert from 'node:assert/strict';
import test from 'node:test';
import { labelFor, readStats, safeEventKey } from './stats.js';

const sample = {
  window_days: 7,
  active_users: 12,
  window: {
    new_profiles: 3,
    rounds_started: 20,
    rounds_finished: 14,
    skins_rounds: 2,
    hole_scores: 180,
    reactions: 9,
    friend_requests: 4,
    courses_added: 1,
    hole_pins_added: 6,
    hole_pins_edited: 2,
    distances_set: 5,
    hole_photos: 7,
    events: {
      round_started: 20,
      round_finished: 14,
    },
    note: 'do not render strings',
  },
  totals: {
    profiles: 100,
    profiles_with_photo: 40,
    rounds: 80,
    rounds_finished: 70,
    hole_scores: 900,
    reactions: 50,
    friendships: 30,
    courses: 8,
    hole_pins: 60,
    hole_photos: 15,
    email: 'hidden@example.com',
  },
};

test('reads the documented shape and skips strings', () => {
  const stats = readStats(sample);
  assert.equal(stats.windowDays, 7);
  assert.deepEqual(
    stats.windowEntries.map(([key]) => key),
    [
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
    ]
  );
  assert.equal(stats.windowEntries[0][1], 12);
  assert.equal(stats.totalEntries.find(([key]) => key === 'profiles')[1], 100);
  assert.equal(stats.totalEntries.some(([key]) => key === 'email'), false);
  assert.deepEqual(stats.events, [
    ['round_started', 20],
    ['round_finished', 14],
  ]);
  assert.equal(JSON.stringify(stats).includes('hidden@example.com'), false);
  assert.equal(JSON.stringify(stats).includes('do not render strings'), false);
});

test('accepts events at the top and totals under all_time', () => {
  const stats = readStats({
    active_users: 4,
    all_time: { rounds: 9 },
    events: {},
    extra_bucket: { custom_metric: 2 },
  });
  assert.equal(stats.events.length, 0);
  assert.equal(stats.totalEntries[0][0], 'rounds');
  assert.equal(stats.windowEntries.some(([key, value]) => key === 'custom_metric' && value === 2), true);
});

test('keeps an extra numeric group when window is already present', () => {
  const stats = readStats({
    window: { rounds_started: 1, events: {} },
    totals: { rounds: 3 },
    extra_bucket: { custom_metric: 2 },
  });
  assert.equal(stats.extra[0].id, 'extra_bucket');
  assert.equal(stats.extra[0].entries[0][1], 2);
});

test('unwraps a one-row array and labels known keys', () => {
  const stats = readStats([{ window_days: 30, window: { rounds_started: 1 }, totals: {} }]);
  assert.equal(stats.windowDays, 30);
  assert.equal(labelFor('rounds_started'), 'Rounds started');
  assert.equal(labelFor('custom_metric'), 'Custom Metric');
});

test('drops event keys that look like addresses or ids', () => {
  assert.equal(safeEventKey('player@example.com'), false);
  assert.equal(safeEventKey('123456789'), false);
  assert.equal(safeEventKey('round_started'), true);
  const stats = readStats({
    window: { events: { 'player@example.com': 4, round_started: 2 } },
    totals: {},
  });
  assert.deepEqual(stats.events, [['round_started', 2]]);
});

test('returns null for a non-object payload', () => {
  assert.equal(readStats(null), null);
  assert.equal(readStats('nope'), null);
  assert.equal(readStats([]), null);
});
