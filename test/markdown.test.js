import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heading, bullet } from '../src/markdown.js';

test('heading renders the requested level', () => {
  assert.equal(heading('Title'), '## Title');
  assert.equal(heading('Sub', 3), '### Sub');
});

test('bullet renders a markdown list item', () => {
  assert.equal(bullet('item'), '- item');
});
