import fs from 'node:fs';
import path from 'node:path';
import { listSnapshots } from './snapshot.js';
import { compareSnapshots } from './compare.js';
import { heading, bullet } from './markdown.js';

function stampFromFile(file) {
  const m = path.basename(file).match(/snapshot-(.+)\.json$/);
  return m ? m[1] : path.basename(file);
}

function formatChange(c) {
  if (c.type === 'added') return bullet(`${c.model}: new model available`);
  if (c.type === 'removed') return bullet(`${c.model}: model removed`);
  return bullet(`${c.model}: ${c.field} changed from ${JSON.stringify(c.from)} to ${JSON.stringify(c.to)}`);
}

export function buildChangelog(snapshotsDir) {
  const files = listSnapshots(snapshotsDir);
  const lines = [heading('Model Changelog'), ''];
  for (let i = 1; i < files.length; i++) {
    const oldSnap = JSON.parse(fs.readFileSync(files[i - 1], 'utf8'));
    const newSnap = JSON.parse(fs.readFileSync(files[i], 'utf8'));
    const changes = compareSnapshots(oldSnap, newSnap);
    if (!changes.length) continue;
    lines.push(heading(`${stampFromFile(files[i - 1])} -> ${stampFromFile(files[i])}`, 2), '');
    for (const c of changes) lines.push(formatChange(c));
    lines.push('');
  }
  return lines.join('\n');
}
