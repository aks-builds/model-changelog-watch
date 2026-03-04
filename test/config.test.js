import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadConfig } from '../src/config.js';

test('loadConfig defaults to an empty ignoreFields list when no .mcwrc.json exists', () => {
  const cfg = loadConfig(path.join(process.cwd(), 'test', 'fixtures'));
  assert.deepEqual(cfg.ignoreFields, []);
});

test('loadConfig reads ignoreFields from a .mcwrc.json file', () => {
  const dir = path.join(process.cwd(), 'test', 'fixtures', 'tmp-config');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, '.mcwrc.json'), JSON.stringify({ ignoreFields: ['generated_at'] }));
  const cfg = loadConfig(dir);
  assert.deepEqual(cfg.ignoreFields, ['generated_at']);
  fs.rmSync(dir, { recursive: true, force: true });
});
