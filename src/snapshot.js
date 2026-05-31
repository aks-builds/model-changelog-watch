import fs from 'node:fs';
import path from 'node:path';
import { todayStamp } from './dates.js';
import { validateSpec } from './validate.js';

export function mergeSpecs(specsDir) {
  const files = fs.readdirSync(specsDir).filter((f) => f.endsWith('.json')).sort();
  if (files.length === 0) {
    throw new Error(`No spec files (*.json) found in ${specsDir}`);
  }
  const models = {};
  const definedIn = {};
  for (const file of files) {
    const spec = JSON.parse(fs.readFileSync(path.join(specsDir, file), 'utf8'));
    validateSpec(spec, file);
    for (const model of spec.models) {
      const key = `${spec.provider}/${model.id}`;
      if (key in models) {
        throw new Error(`Duplicate model id "${key}" found in both ${definedIn[key]} and ${file}`);
      }
      definedIn[key] = file;
      const { id, ...rest } = model;
      models[key] = rest;
    }
  }
  return { generated_at: new Date().toISOString(), models };
}

export function writeSnapshot(outDir, snapshot) {
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `snapshot-${todayStamp()}.json`);
  fs.writeFileSync(file, JSON.stringify(snapshot, null, 2) + '\n');
  return file;
}

export function listSnapshots(dir) {
  return fs
    .readdirSync(dir)
    .filter((f) => f.startsWith('snapshot-') && f.endsWith('.json'))
    .sort()
    .map((f) => path.join(dir, f));
}
