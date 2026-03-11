import fs from 'node:fs';
import path from 'node:path';
import { listSnapshots } from './snapshot.js';
import { compareSnapshots, summarize } from './compare.js';
import { heading, bullet, table } from './markdown.js';
import { isWithinRange } from './dates.js';

function snapshotStamp(file) {
  const m = path.basename(file).match(/snapshot-(.+)\.json$/);
  return m ? m[1] : path.basename(file);
}

function formatChange(c) {
  const tag = c.severity === 'breaking' ? '**BREAKING**' : 'info';
  if (c.type === 'added') return bullet(`[${tag}] ${c.model}: new model available`);
  if (c.type === 'removed') return bullet(`[${tag}] ${c.model}: model removed`);
  if (c.field === 'modalities' || c.field === 'supported_features') {
    const parts = [];
    if (c.added?.length) parts.push(`+${c.added.join(', +')}`);
    if (c.removed?.length) parts.push(`-${c.removed.join(', -')}`);
    return bullet(`[${tag}] ${c.model}: ${c.field} changed (${parts.join(' ')})`);
  }
  if (c.delta != null) {
    const sign = c.delta > 0 ? '+' : '';
    return bullet(`[${tag}] ${c.model}: ${c.field} ${c.from} -> ${c.to} (${sign}${c.delta})`);
  }
  return bullet(`[${tag}] ${c.model}: ${c.field} changed from ${JSON.stringify(c.from)} to ${JSON.stringify(c.to)}`);
}

export function buildChangelog(snapshotsDir, opts = {}) {
  const files = listSnapshots(snapshotsDir).filter((f) => isWithinRange(snapshotStamp(f), opts.since, opts.until));
  const sections = [];
  const tocEntries = [];
  for (let i = 1; i < files.length; i++) {
    const oldSnap = JSON.parse(fs.readFileSync(files[i - 1], 'utf8'));
    const newSnap = JSON.parse(fs.readFileSync(files[i], 'utf8'));
    let changes = compareSnapshots(oldSnap, newSnap, { ignoreFields: opts.ignoreFields });
    if (opts.severity) changes = changes.filter((c) => c.severity === opts.severity);
    if (!changes.length) continue;
    const from = snapshotStamp(files[i - 1]), to = snapshotStamp(files[i]);
    tocEntries.push(`${from} -> ${to}`);
    const counts = summarize(changes);
    const byProvider = {};
    for (const c of changes) {
      const provider = c.model.split('/')[0];
      (byProvider[provider] ||= []).push(c);
    }
    const lines = [
      heading(`${from} -> ${to}`, 2),
      '',
      table(['Added', 'Removed', 'Modified'], [[counts.added, counts.removed, counts.modified]]),
      '',
    ];
    for (const provider of Object.keys(byProvider).sort()) {
      lines.push(heading(provider, 3));
      for (const c of byProvider[provider]) lines.push(formatChange(c));
      lines.push('');
    }
    sections.push(lines.join('\n'));
  }
  if (!sections.length) {
    return [heading('Model Changelog'), '', 'No changes detected across the given snapshots.'].join('\n');
  }
  const toc = tocEntries.length > 1 ? [heading('Contents', 2), ...tocEntries.map((t) => bullet(t)), ''].join('\n') : '';
  return [heading('Model Changelog'), '', toc, ...sections].join('\n');
}
