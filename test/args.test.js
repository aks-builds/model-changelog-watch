import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs } from '../src/args.js';

test('parses command, positional args, and flags', () => {
  const { command, positional, flags } = parseArgs(['diff', 'a.json', 'b.json', '--format', 'json']);
  assert.equal(command, 'diff');
  assert.deepEqual(positional, ['a.json', 'b.json']);
  assert.equal(flags.format, 'json');
});

test('boolean flags default to true when no value follows', () => {
  const { flags } = parseArgs(['diff', '--summary-only']);
  assert.equal(flags['summary-only'], true);
});

test('supports --flag=value syntax in addition to --flag value', () => {
  const { flags } = parseArgs(['changelog', 'dir', '--since=2025-01-01']);
  assert.equal(flags.since, '2025-01-01');
});
