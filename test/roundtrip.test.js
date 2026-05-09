import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const bin = path.join(__dirname, '..', 'bin', 'mcw.js');

test('full round trip: specs -> snapshot -> diff -> changelog reflects real capability changes', () => {
  const tmp = path.join(__dirname, 'fixtures', 'tmp-roundtrip');
  fs.mkdirSync(tmp, { recursive: true });
  const snapOut = path.join(tmp, 'snapshots');
  execFileSync('node', [bin, 'snapshot', '--specs', path.join(__dirname, 'fixtures', 'specs-v1'), '--out', snapOut]);
  const [snapFile] = fs.readdirSync(snapOut);
  const before = JSON.parse(fs.readFileSync(path.join(snapOut, snapFile), 'utf8'));
  assert.ok(before.models['openai/gpt-4o']);

  const afterPath = path.join(snapOut, 'snapshot-2099-01-01.json');
  const after = JSON.parse(JSON.stringify(before));
  after.models['openai/gpt-4o'].context_length = 999999;
  fs.writeFileSync(afterPath, JSON.stringify(after, null, 2));

  const diffOut = execFileSync('node', [bin, 'diff', path.join(snapOut, snapFile), afterPath], { encoding: 'utf8' });
  assert.match(diffOut, /context_length/);

  const changelogOut = execFileSync('node', [bin, 'changelog', snapOut], { encoding: 'utf8' });
  assert.match(changelogOut, /context_length/);

  fs.rmSync(tmp, { recursive: true, force: true });
});
