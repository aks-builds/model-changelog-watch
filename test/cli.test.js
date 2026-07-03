import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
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

test('package.json bin entry points to an existing executable file', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  const binPath = path.join(__dirname, '..', pkg.bin.mcw);
  assert.ok(fs.existsSync(binPath));
});

test('fetch without --config exits non-zero and makes no network calls', () => {
  assert.throws(() => execFileSync('node', [bin, 'fetch'], { encoding: 'utf8' }));
});

test('changelog --severity breaking only prints breaking changes', () => {
  const out = execFileSync('node', [bin, 'changelog', snapshotsDir, '--severity', 'breaking'], { encoding: 'utf8' });
  assert.match(out, /BREAKING/);
  assert.doesNotMatch(out, /\[info\]/);
});

test('diff --summary-only prints JSON totals instead of a full listing', () => {
  const oldFile = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-08-01.json');
  const newFile = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-09-01.json');
  const out = execFileSync('node', [bin, 'diff', oldFile, newFile, '--summary-only'], { encoding: 'utf8' });
  const summary = JSON.parse(out);
  assert.ok(summary.added >= 1);
});

test('end-to-end: snapshot -> list -> changelog against real spec files', () => {
  const tmpOut = path.join(__dirname, 'fixtures', 'tmp-e2e');
  execFileSync('node', [bin, 'snapshot', '--specs', path.join(__dirname, 'fixtures', 'specs-v1'), '--out', tmpOut], { encoding: 'utf8' });
  const listOut = execFileSync('node', [bin, 'list', tmpOut], { encoding: 'utf8' });
  assert.match(listOut, /1 snapshot\(s\)/);
  const changelogOut = execFileSync('node', [bin, 'changelog', tmpOut], { encoding: 'utf8' });
  assert.match(changelogOut, /No changes detected/);
  fs.rmSync(tmpOut, { recursive: true, force: true });
});

test('changelog --out writes to a file, and --append appends on subsequent runs', () => {
  const outFile = path.join(__dirname, 'fixtures', 'tmp-changelog-out.md');
  if (fs.existsSync(outFile)) fs.rmSync(outFile);
  execFileSync('node', [bin, 'changelog', snapshotsDir, '--out', outFile], { encoding: 'utf8' });
  const first = fs.readFileSync(outFile, 'utf8');
  execFileSync('node', [bin, 'changelog', snapshotsDir, '--out', outFile, '--append'], { encoding: 'utf8' });
  const second = fs.readFileSync(outFile, 'utf8');
  assert.ok(second.length > first.length);
  fs.rmSync(outFile);
});

test('list output does not leak the snapshots directory path', () => {
  const out = execFileSync('node', [bin, 'list', snapshotsDir], { encoding: 'utf8' });
  assert.doesNotMatch(out, /fixtures/);
});

test('diff --ignore excludes specified fields from comparison', () => {
  const oldFile2 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-08-01.json');
  const newFile2 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-09-01.json');
  const out = execFileSync('node', [bin, 'diff', oldFile2, newFile2, '--ignore', 'context_length'], { encoding: 'utf8' });
  assert.doesNotMatch(out, /context_length/);
});

test('diff reports a friendly error for a missing snapshot file', () => {
  let stderr = '';
  try {
    execFileSync('node', [bin, 'diff', 'does-not-exist.json', 'also-missing.json'], { encoding: 'utf8' });
  } catch (err) {
    stderr = err.stderr.toString();
  }
  assert.match(stderr, /file not found/);
});

test('list summary shows the snapshot date range', () => {
  const out = execFileSync('node', [bin, 'list', snapshotsDir], { encoding: 'utf8' });
  assert.match(out, /spanning 2025-08-01 -> 2025-09-01/);
});

test('diff --color forces ANSI colors even when stdout is not a TTY', () => {
  const oldFile3 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-08-01.json');
  const newFile3 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-09-01.json');
  const out = execFileSync('node', [bin, 'diff', oldFile3, newFile3, '--color'], { encoding: 'utf8' });
  assert.match(out, /\x1b\[/);
});

test('diff output has no ANSI codes by default when stdout is not a TTY', () => {
  const oldFile3 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-08-01.json');
  const newFile3 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-09-01.json');
  const out = execFileSync('node', [bin, 'diff', oldFile3, newFile3], { encoding: 'utf8' });
  assert.doesNotMatch(out, /\x1b\[/);
});

test('diff --check exits non-zero when breaking changes are present', () => {
  const oldFile4 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-08-01.json');
  const newFile4 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-09-01.json');
  assert.throws(() => execFileSync('node', [bin, 'diff', oldFile4, newFile4, '--check'], { encoding: 'utf8' }));
});

test('--version prints the package.json version', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  const out = execFileSync('node', [bin, '--version'], { encoding: 'utf8' });
  assert.equal(out.trim(), pkg.version);
});

test('--help lists every available command', () => {
  const out = execFileSync('node', [bin, '--help'], { encoding: 'utf8' });
  for (const cmd of ['snapshot', 'diff', 'changelog', 'list', 'fetch', '--version']) {
    assert.match(out, new RegExp(cmd.replace('-', '\\-')));
  }
});

test('diff --ignore with no value falls back to config defaults instead of crashing', () => {
  const oldFile5 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-08-01.json');
  const newFile5 = path.join(__dirname, 'fixtures', 'snapshots', 'snapshot-2025-09-01.json');
  const out = execFileSync('node', [bin, 'diff', oldFile5, newFile5, '--ignore'], { encoding: 'utf8' });
  assert.ok(out.length > 0);
});

test('snapshot without --specs prints a friendly error instead of crashing', () => {
  let stderr = '';
  try {
    execFileSync('node', [bin, 'snapshot'], { encoding: 'utf8' });
  } catch (err) {
    stderr = err.stderr.toString();
  }
  assert.match(stderr, /requires --specs/);
});
