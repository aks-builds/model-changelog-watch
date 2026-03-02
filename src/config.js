import fs from 'node:fs';
import path from 'node:path';

export function loadConfig(cwd = process.cwd()) {
  const file = path.join(cwd, '.mcwrc.json');
  if (!fs.existsSync(file)) return { ignoreFields: [] };
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { ignoreFields: raw.ignoreFields || [] };
}
