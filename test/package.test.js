import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('package.json declares the expected discovery keywords', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
  for (const tag of ['cli', 'llm', 'changelog', 'monitoring', 'ai-ops', 'diffing']) {
    assert.ok(pkg.keywords.includes(tag), `expected keywords to include ${tag}`);
  }
});
