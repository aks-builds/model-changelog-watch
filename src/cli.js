import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from './args.js';
import { mergeSpecs, writeSnapshot, listSnapshots } from './snapshot.js';
import { compareSnapshots, summarize } from './compare.js';
import { buildChangelog } from './changelog.js';
import { loadConfig } from './config.js';

const EXIT_OK = 0;
const EXIT_ERROR = 1;
const RED = '\x1b[31m';
const GREEN = '\x1b[32m';
const RESET = '\x1b[0m';

const HELP = `mcw - model-changelog-watch

Track how LLM provider models silently change over time.

Usage:
  mcw snapshot --specs <dir> [--out <dir>]
  mcw diff <old.json> <new.json> [--summary-only] [--ignore f1,f2] [--color] [--no-color] [--check]
  mcw changelog <snapshotsDir> [--since <date>] [--until <date>] [--severity breaking|info] [--out <file>] [--append] [--ignore f1,f2]
  mcw list <snapshotsDir>
  mcw fetch --config <file> [--out <dir>]
  mcw --version
  mcw --help
`;

function stampFromFilename(file) {
  return path.basename(file).replace(/^snapshot-/, '').replace(/\.json$/, '');
}

function colorize(text, color, enabled) {
  return enabled ? `${color}${text}${RESET}` : text;
}

const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

export async function main(argv) {
  const { command, positional, flags } = parseArgs(argv);
  if (command === '--version' || flags.version) {
    console.log(pkg.version);
    return EXIT_OK;
  }
  if (!command || command === '--help' || flags.help) {
    console.log(HELP);
    return EXIT_OK;
  }
  const config = loadConfig();
  const ignoreFields = typeof flags.ignore === 'string' ? flags.ignore.split(',') : config.ignoreFields;
  try {
    if (command === 'snapshot') {
      if (!flags.specs) {
        console.error('mcw snapshot requires --specs <dir>.');
        return EXIT_ERROR;
      }
      const snap = mergeSpecs(flags.specs);
      const file = writeSnapshot(flags.out || 'snapshots', snap);
      console.log(`Wrote ${file}`);
      return EXIT_OK;
    }
    if (command === 'diff') {
      const oldSnap = JSON.parse(fs.readFileSync(positional[0], 'utf8'));
      const newSnap = JSON.parse(fs.readFileSync(positional[1], 'utf8'));
      const changes = compareSnapshots(oldSnap, newSnap, { ignoreFields });
      if (flags['summary-only']) {
        console.log(JSON.stringify(summarize(changes), null, 2));
        return EXIT_OK;
      }
      const useColor = flags.color ? true : (!flags['no-color'] && Boolean(process.stdout.isTTY));
      for (const c of changes) {
        const label = `[${c.severity}] ${c.type} ${c.model}${c.field ? ' ' + c.field : ''}`;
        console.log(colorize(label, c.severity === 'breaking' ? RED : GREEN, useColor));
      }
      if (!changes.length) console.log('No changes detected.');
      if (flags.check && changes.some((c) => c.severity === 'breaking')) {
        return EXIT_ERROR;
      }
      return EXIT_OK;
    }
    if (command === 'changelog') {
      const md = buildChangelog(positional[0], { since: flags.since, until: flags.until, severity: flags.severity, ignoreFields });
      if (flags.out) {
        if (flags.append && fs.existsSync(flags.out)) fs.appendFileSync(flags.out, '\n' + md);
        else fs.writeFileSync(flags.out, md);
        console.log(`Wrote changelog to ${flags.out}`);
      } else {
        console.log(md);
      }
      return EXIT_OK;
    }
    if (command === 'list') {
      const files = listSnapshots(positional[0]);
      for (const f of files) console.log(path.basename(f));
      if (files.length) {
        console.log(`${files.length} snapshot(s) spanning ${stampFromFilename(files[0])} -> ${stampFromFilename(files[files.length - 1])}`);
      } else {
        console.log('0 snapshot(s)');
      }
      return EXIT_OK;
    }
    if (command === 'fetch') {
      if (!flags.config) {
        console.error('mcw fetch requires --config <file> mapping provider names to spec URLs.');
        return EXIT_ERROR;
      }
      console.warn('mcw fetch performs live network requests and is not covered by automated tests.');
      const { fetchAll } = await import('./fetch.js');
      const sources = JSON.parse(fs.readFileSync(flags.config, 'utf8'));
      const results = await fetchAll(sources);
      const outDir = flags.out || '.';
      fs.mkdirSync(outDir, { recursive: true });
      for (const [provider, spec] of Object.entries(results)) {
        fs.writeFileSync(path.join(outDir, `${provider}.json`), JSON.stringify(spec, null, 2) + '\n');
      }
      return EXIT_OK;
    }
    console.error(`Unknown command: ${command}`);
    return EXIT_ERROR;
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.error(`Error: file not found: ${err.path}`);
    } else {
      console.error(`Error: ${err.message}`);
    }
    return EXIT_ERROR;
  }
}
