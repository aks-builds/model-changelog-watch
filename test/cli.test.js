import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bin = path.join(__dirname, '..', 'bin', 'mcw.js');

test('--help prints usage', () => {
  const out = execFileSync('node', [bin, '--help'], { encoding: 'utf8' });
  assert.match(out, /Usage:/);
});

test('unknown command exits non-zero', () => {
  assert.throws(() => execFileSync('node', [bin, 'bogus'], { encoding: 'utf8' }));
});
