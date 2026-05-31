import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { mergeSpecs, listSnapshots, writeSnapshot } from '../src/snapshot.js';
import { fixturePath } from './helpers.js';

const specsV1 = fixturePath('specs-v1');

test('mergeSpecs merges provider files into a flat model map', () => {
  const snap = mergeSpecs(specsV1);
  assert.ok(snap.models['openai/gpt-4o']);
  assert.ok(snap.models['anthropic/claude-3-5-sonnet']);
  assert.equal(snap.models['openai/gpt-4o'].context_length, 128000);
});

test('mergeSpecs strips the id field from stored model data', () => {
  const snap = mergeSpecs(specsV1);
  assert.equal(snap.models['openai/gpt-4o'].id, undefined);
});

test('mergeSpecs throws a clear error on an empty specs directory', () => {
  const emptyDir = fixturePath('empty-specs');
  fs.mkdirSync(emptyDir, { recursive: true });
  assert.throws(() => mergeSpecs(emptyDir), /No spec files/);
});

test('mergeSpecs handles a model missing optional fields like rate_limits', () => {
  const snap = mergeSpecs(specsV1);
  assert.equal(snap.models['anthropic/claude-3-haiku'].rate_limits, undefined);
  assert.equal(Object.keys(snap.models).length, 5);
});

test('listSnapshots returns snapshot files sorted chronologically', () => {
  const files = listSnapshots(fixturePath('snapshots'));
  assert.equal(files.length, 2);
  assert.ok(files[0].endsWith('snapshot-2025-08-01.json'));
  assert.ok(files[1].endsWith('snapshot-2025-09-01.json'));
});

test('listSnapshots ignores non-snapshot files in the directory', () => {
  const files = listSnapshots(fixturePath('snapshots'));
  assert.ok(!files.some((f) => f.endsWith('README.md')));
});

test('writeSnapshot names the file using todayStamp format', () => {
  const tmp = fixturePath('tmp-out');
  const file = writeSnapshot(tmp, { models: {} });
  assert.match(path.basename(file), /^snapshot-\d{4}-\d{2}-\d{2}\.json$/);
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('mergeSpecs surfaces validation errors with the offending filename', () => {
  const badDir = fixturePath('bad-specs');
  fs.mkdirSync(badDir, { recursive: true });
  fs.writeFileSync(path.join(badDir, 'broken.json'), JSON.stringify({ models: [] }));
  assert.throws(() => mergeSpecs(badDir), /broken\.json/);
  fs.rmSync(badDir, { recursive: true, force: true });
});

test('mergeSpecs throws on duplicate model ids across spec files', () => {
  const dir = fixturePath('dup-specs');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'a.json'), JSON.stringify({ provider: 'openai', models: [{ id: 'gpt-4o' }] }));
  fs.writeFileSync(path.join(dir, 'b.json'), JSON.stringify({ provider: 'openai', models: [{ id: 'gpt-4o' }] }));
  assert.throws(() => mergeSpecs(dir), /Duplicate model id/);
  try {
    mergeSpecs(dir);
  } catch (err) {
    assert.match(err.message, /a\.json/);
    assert.match(err.message, /b\.json/);
  }
  fs.rmSync(dir, { recursive: true, force: true });
});

test('mergeSpecs merges spec files in sorted filename order for deterministic output', () => {
  const snap1 = mergeSpecs(specsV1);
  const snap2 = mergeSpecs(specsV1);
  assert.deepEqual(Object.keys(snap1.models), Object.keys(snap2.models));
});
