import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compareSnapshots } from '../src/compare.js';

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
  assert.deepEqual(changes[0], { type: 'modified', model: 'openai/gpt-4o', field: 'context_length', from: 128000, to: 256000 });
});
