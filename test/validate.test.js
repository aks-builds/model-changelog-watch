import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateSpec } from '../src/validate.js';

test('accepts a well-formed spec', () => {
  assert.equal(validateSpec({ provider: 'openai', models: [{ id: 'gpt-4o' }] }), true);
});

test('rejects a spec missing provider', () => {
  assert.throws(() => validateSpec({ models: [] }), /provider/);
});

test('rejects a spec whose models is not an array', () => {
  assert.throws(() => validateSpec({ provider: 'openai', models: {} }), /models/);
});

test('rejects a model without an id', () => {
  assert.throws(() => validateSpec({ provider: 'openai', models: [{}] }), /id/);
});
