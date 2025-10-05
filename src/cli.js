import fs from 'node:fs';
import { mergeSpecs, writeSnapshot, listSnapshots } from './snapshot.js';
import { compareSnapshots } from './compare.js';
import { buildChangelog } from './changelog.js';

const HELP = `mcw - model-changelog-watch

Usage:
  mcw snapshot --specs <dir> [--out <dir>]
  mcw diff <old.json> <new.json>
  mcw changelog <snapshotsDir> [--since <date>] [--until <date>]
  mcw list <snapshotsDir>
  mcw --help
`;

function parseFlags(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      flags[args[i].slice(2)] = args[i + 1];
      i++;
    } else {
      positional.push(args[i]);
    }
  }
  return { flags, positional };
}

export function main(argv) {
  const [command, ...rest] = argv;
  if (!command || command === '--help') {
    console.log(HELP);
    return 0;
  }
  const { flags, positional } = parseFlags(rest);
  if (command === 'snapshot') {
    const snap = mergeSpecs(flags.specs);
    const file = writeSnapshot(flags.out || 'snapshots', snap);
    console.log(`Wrote ${file}`);
    return 0;
  }
  if (command === 'diff') {
    const oldSnap = JSON.parse(fs.readFileSync(positional[0], 'utf8'));
    const newSnap = JSON.parse(fs.readFileSync(positional[1], 'utf8'));
    const changes = compareSnapshots(oldSnap, newSnap);
    for (const c of changes) console.log(`${c.type} ${c.model}${c.field ? ' ' + c.field : ''}`);
    if (!changes.length) console.log('No changes detected.');
    return 0;
  }
  if (command === 'changelog') {
    const md = buildChangelog(positional[0], { since: flags.since, until: flags.until });
    console.log(md);
    return 0;
  }
  if (command === 'list') {
    const files = listSnapshots(positional[0]);
    for (const f of files) console.log(f);
    console.log(`${files.length} snapshot(s)`);
    return 0;
  }
  console.error(`Unknown command: ${command}`);
  return 1;
}
