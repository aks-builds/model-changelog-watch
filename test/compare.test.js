import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareSnapshots, summarize } from '../src/compare.js';
import { mergeSpecs } from '../src/snapshot.js';
import { fixturePath } from './helpers.js';

const specsV1 = fixturePath('specs-v1');
const specsV2 = fixturePath('specs-v2');

test('detects added and removed models', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { context_length: 128000 } } };
  const newSnap = { models: { 'openai/gpt-5': { context_length: 400000 } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.ok(changes.some((c) => c.type === 'removed' && c.model === 'openai/gpt-4o'));
  assert.ok(changes.some((c) => c.type === 'added' && c.model === 'openai/gpt-5'));
});

test('detects field-level modifications', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { context_length: 128000 } } };
  const newSnap = { models: { 'openai/gpt-4o': { context_length: 256000 } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.deepEqual(changes[0], { type: 'modified', model: 'openai/gpt-4o', field: 'context_length', from: 128000, to: 256000, delta: 128000, severity: 'info' });
});

test('compareSnapshots reflects real changes between specs-v1 and specs-v2 fixtures', () => {
  const oldSnap = mergeSpecs(specsV1);
  const newSnap = mergeSpecs(specsV2);
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.ok(changes.some((c) => c.type === 'added' && c.model === 'openai/gpt-5'));
  assert.ok(changes.some((c) => c.model === 'openai/gpt-4o' && c.field === 'context_length'));
});

test('detects fields newly introduced in the new snapshot only', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { context_length: 128000 } } };
  const newSnap = { models: { 'openai/gpt-4o': { context_length: 128000, deprecated: true } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.ok(changes.some((c) => c.field === 'deprecated' && c.to === true));
});

test('detects modality additions and removals', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { modalities: ['text', 'image'] } } };
  const newSnap = { models: { 'openai/gpt-4o': { modalities: ['text', 'audio'] } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  const c = changes.find((c) => c.field === 'modalities');
  assert.deepEqual(c.added, ['audio']);
  assert.deepEqual(c.removed, ['image']);
});

test('ignores modalities that are just reordered', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { modalities: ['text', 'image'] } } };
  const newSnap = { models: { 'openai/gpt-4o': { modalities: ['image', 'text'] } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.equal(changes.length, 0);
});

test('orders changes deterministically by model key regardless of input order', () => {
  const oldSnap = { models: { 'openai/gpt-5': { context_length: 1 }, 'anthropic/claude': { context_length: 1 } } };
  const newSnap = { models: { 'openai/gpt-5': { context_length: 2 }, 'anthropic/claude': { context_length: 2 } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.deepEqual(changes.map((c) => c.model), ['anthropic/claude', 'openai/gpt-5']);
});

test('orders field-level changes deterministically within a model', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { zeta: 1, alpha: 1 } } };
  const newSnap = { models: { 'openai/gpt-4o': { zeta: 2, alpha: 2 } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.deepEqual(changes.map((c) => c.field), ['alpha', 'zeta']);
});

test('reports a negative delta when a numeric field decreases', () => {
  const oldSnap = { models: { 'anthropic/claude': { rate_limits_rpm: 400 } } };
  const newSnap = { models: { 'anthropic/claude': { rate_limits_rpm: 300 } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.equal(changes[0].delta, -100);
});

test('marks a removed model as breaking severity', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { context_length: 128000 } } };
  const newSnap = { models: {} };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.equal(changes[0].severity, 'breaking');
});

test('marks a decreased numeric field as breaking severity', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { context_length: 256000 } } };
  const newSnap = { models: { 'openai/gpt-4o': { context_length: 128000 } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.equal(changes[0].severity, 'breaking');
});

test('marks a decreased rate limit as breaking severity', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { rate_limits: { rpm: 500 } } } };
  const newSnap = { models: { 'openai/gpt-4o': { rate_limits: { rpm: 300 } } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.equal(changes[0].severity, 'breaking');
});

test('summarize counts changes by type', () => {
  const changes = [{ type: 'added' }, { type: 'added' }, { type: 'removed' }, { type: 'modified' }];
  assert.deepEqual(summarize(changes), { added: 2, removed: 1, modified: 1 });
});

test('reports each rate_limits subfield as its own change with a delta', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { rate_limits: { rpm: 500, tpm: 150000 } } } };
  const newSnap = { models: { 'openai/gpt-4o': { rate_limits: { rpm: 300, tpm: 150000 } } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.equal(changes.length, 1);
  assert.equal(changes[0].field, 'rate_limits.rpm');
  assert.equal(changes[0].delta, -200);
});

test('compareSnapshots ignores fields listed in ignoreFields', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { context_length: 128000, notes: 'a' } } };
  const newSnap = { models: { 'openai/gpt-4o': { context_length: 128000, notes: 'b' } } };
  const changes = compareSnapshots(oldSnap, newSnap, { ignoreFields: ['notes'] });
  assert.equal(changes.length, 0);
});

test('treats two NaN values as unchanged instead of flagging a false positive', () => {
  const oldSnap = { models: { 'openai/gpt-4o': { context_length: NaN } } };
  const newSnap = { models: { 'openai/gpt-4o': { context_length: NaN } } };
  const changes = compareSnapshots(oldSnap, newSnap);
  assert.equal(changes.length, 0);
});
