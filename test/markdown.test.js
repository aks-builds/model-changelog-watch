import { test } from 'node:test';
import assert from 'node:assert/strict';
import { heading, bullet, table } from '../src/markdown.js';

test('heading renders the requested level', () => {
  assert.equal(heading('Title'), '## Title');
  assert.equal(heading('Sub', 3), '### Sub');
});

test('bullet renders a markdown list item', () => {
  assert.equal(bullet('item'), '- item');
});

test('table renders a markdown table with a header, separator, and rows', () => {
  const md = table(['A', 'B'], [[1, 2], [3, 4]]);
  assert.equal(md, '| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |');
});

test('table renders only a header and separator when there are no rows', () => {
  const md = table(['A', 'B'], []);
  assert.equal(md, '| A | B |\n| --- | --- |');
});
