import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDate, isWithinRange } from '../src/dates.js';

test('parseDate throws on invalid input', () => {
  assert.throws(() => parseDate('not-a-date'));
});

test('isWithinRange respects since/until bounds', () => {
  assert.equal(isWithinRange('2025-08-15', '2025-08-01', '2025-08-31'), true);
  assert.equal(isWithinRange('2025-07-01', '2025-08-01', '2025-08-31'), false);
  assert.equal(isWithinRange('2025-09-01', '2025-08-01', '2025-08-31'), false);
});
