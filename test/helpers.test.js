import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fixturePath } from './helpers.js';

test('fixturePath resolves paths inside the fixtures directory', () => {
  const p = fixturePath('specs-v1', 'openai.json');
  assert.ok(fs.existsSync(p));
  assert.match(p, /fixtures[\\/]specs-v1[\\/]openai\.json$/);
});
