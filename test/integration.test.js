import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bin = path.join(__dirname, '..', 'bin', 'mcw.js');
const snapshotsDir = path.join(__dirname, 'fixtures', 'snapshots');

test('every documented command runs without crashing', () => {
  execFileSync('node', [bin, '--version'], { encoding: 'utf8' });
  execFileSync('node', [bin, '--help'], { encoding: 'utf8' });
  execFileSync('node', [bin, 'list', snapshotsDir], { encoding: 'utf8' });
  execFileSync('node', [bin, 'changelog', snapshotsDir], { encoding: 'utf8' });
  execFileSync('node', [
    bin,
    'diff',
    path.join(snapshotsDir, 'snapshot-2025-08-01.json'),
    path.join(snapshotsDir, 'snapshot-2025-09-01.json'),
  ], { encoding: 'utf8' });
  assert.throws(() => execFileSync('node', [bin, 'fetch'], { encoding: 'utf8' }));
});
