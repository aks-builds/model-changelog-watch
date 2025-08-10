import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bin = path.join(__dirname, '..', 'bin', 'mcw.js');
const snapshotsDir = path.join(__dirname, 'fixtures', 'snapshots');

test('--help prints usage', () => {
  const out = execFileSync('node', [bin, '--help'], { encoding: 'utf8' });
  assert.match(out, /Usage:/);
});

test('unknown command exits non-zero', () => {
  assert.throws(() => execFileSync('node', [bin, 'bogus'], { encoding: 'utf8' }));
});

test('list prints snapshot files for a directory', () => {
  const out = execFileSync('node', [bin, 'list', snapshotsDir], { encoding: 'utf8' });
  assert.match(out, /snapshot-2025-08-01\.json/);
  assert.match(out, /2 snapshot\(s\)/);
});

test('changelog prints a markdown changelog for a snapshots directory', () => {
  const out = execFileSync('node', [bin, 'changelog', snapshotsDir], { encoding: 'utf8' });
  assert.match(out, /Model Changelog/);
  assert.match(out, /openai\/gpt-5/);
});
