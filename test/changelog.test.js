import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs2 from 'node:fs';
import path from 'node:path';
import { buildChangelog } from '../src/changelog.js';
import { fixturePath } from './helpers.js';

const snapshotsDir = fixturePath('snapshots');

test('buildChangelog flags added models and modified fields between snapshots', () => {
  const md = buildChangelog(snapshotsDir);
  assert.match(md, /Model Changelog/);
  assert.match(md, /openai\/gpt-5/);
  assert.match(md, /context_length/);
});

test('groups changelog entries by provider', () => {
  const md = buildChangelog(snapshotsDir);
  const anthropicIdx = md.indexOf('### anthropic');
  const openaiIdx = md.indexOf('### openai');
  assert.ok(anthropicIdx > -1 && openaiIdx > -1);
});

test('supports filtering by since/until date range', () => {
  const md = buildChangelog(snapshotsDir, { since: '2025-09-01', until: '2025-09-01' });
  assert.doesNotMatch(md, /gpt-5/);
});

test('changelog output tags breaking changes', () => {
  const md = buildChangelog(snapshotsDir);
  assert.match(md, /\*\*BREAKING\*\*/);
});

test('reports explicitly when there are no changes to show', () => {
  const md = buildChangelog(snapshotsDir, { since: '2025-09-01', until: '2025-09-01' });
  assert.match(md, /No changes detected/);
});

test('generates a table of contents when there is more than one transition', () => {
  const tmp = path.join(process.cwd(), 'test', 'fixtures', 'tmp-toc');
  fs2.mkdirSync(tmp, { recursive: true });
  fs2.writeFileSync(path.join(tmp, 'snapshot-2025-01-01.json'), JSON.stringify({ models: { 'openai/gpt-4o': { context_length: 1 } } }));
  fs2.writeFileSync(path.join(tmp, 'snapshot-2025-02-01.json'), JSON.stringify({ models: { 'openai/gpt-4o': { context_length: 2 } } }));
  fs2.writeFileSync(path.join(tmp, 'snapshot-2025-03-01.json'), JSON.stringify({ models: { 'openai/gpt-4o': { context_length: 3 } } }));
  const md = buildChangelog(tmp);
  assert.match(md, /## Contents/);
  fs2.rmSync(tmp, { recursive: true, force: true });
});

test('shows a per-section change-count table', () => {
  const md = buildChangelog(snapshotsDir);
  assert.match(md, /\| Added \| Removed \| Modified \|/);
});
