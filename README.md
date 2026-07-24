<div align="center">

# 🛰️ model-changelog-watch

**Snapshot LLM provider model specs over time and catch silent capability drift before it breaks production.**

[![CI](https://github.com/aks-builds/model-changelog-watch/actions/workflows/ci.yml/badge.svg)](https://github.com/aks-builds/model-changelog-watch/actions/workflows/ci.yml)
[![CodeQL](https://github.com/aks-builds/model-changelog-watch/actions/workflows/codeql.yml/badge.svg)](https://github.com/aks-builds/model-changelog-watch/actions/workflows/codeql.yml)
[![GitHub release](https://img.shields.io/github/v/release/aks-builds/model-changelog-watch)](https://github.com/aks-builds/model-changelog-watch/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

<img src="docs/how-it-works.png" width="900" alt="How model-changelog-watch works: local provider spec files are merged into dated snapshots, then compared with mcw diff (a --check CI gate on breaking changes) or mcw changelog (a full markdown history) to flag silent capability drift." />

![mcw snapshot and diff against this repo's own example specs](docs/screenshot.png)

*Real capture: `mcw snapshot` followed by `mcw diff --check` running against the
provider specs checked into [`examples/specs/`](examples/specs/) in this repo.*

## Why model-changelog-watch

Pricing trackers watch dollars. Almost nobody watches model capabilities.
Providers routinely change context windows, add or drop modalities, tweak
supported features, and adjust rate limits without a formal deprecation
notice. Teams usually find out when a request that worked yesterday breaks
in production.

`model-changelog-watch` (`mcw`) snapshots structured JSON descriptions of
provider models that you maintain locally, stores dated snapshots, and diffs
consecutive snapshots into a human-readable changelog that flags exactly what
changed and where.

## Status

Stable (1.0). CLI flags and output shapes documented here are considered stable.

## Usage

```
mcw snapshot --specs ./specs --out ./snapshots
mcw diff ./snapshots/snapshot-2025-07-01.json ./snapshots/snapshot-2025-08-01.json --check
mcw changelog ./snapshots --severity breaking
```

## Changelog output

`mcw changelog <snapshotsDir>` walks every pair of consecutive snapshots in a
directory and prints (or writes) a markdown changelog with one section per
transition, flagging added models, removed models, and any field-level
changes in between.

## Architecture

- `src/snapshot.js` - merges provider spec files into a single dated snapshot.
- `src/compare.js` - diffs two snapshots into a list of typed change records.
- `src/changelog.js` - renders a sequence of snapshots into a markdown changelog.
- `src/cli.js` - the `mcw` command-line interface.

## Examples

See [`examples/`](examples/) for a runnable walkthrough with sample spec
files you can edit and re-snapshot.

## A note on network access

Everything above operates on local JSON files. There is one exception: `mcw
fetch` (backed by `src/fetch.js`) can optionally pull provider spec pages
over the network. That code path is intentionally excluded from the test
suite, since core diffing/changelog logic must stay deterministic and
network-free.

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) if a command isn't behaving the
way you expect.

## Why not just watch pricing pages?

Pricing changes are usually announced and easy to scrape. Capability
changes - a smaller context window on an existing model ID, a dropped
modality, a quietly lowered rate limit - are not, and they are what actually
break integrations. This project is deliberately scoped to that gap.

## Configuration

Create a `.mcwrc.json` in your working directory to ignore noisy fields
during diffing:

```json
{ "ignoreFields": ["generated_at"] }
```

Or pass `--ignore field1,field2` on the command line for a one-off run.

## CI usage

```
mcw diff old.json new.json --check
```

Exits non-zero when a breaking change is detected, so you can fail a build
on silent capability drift.

## Real test run

Real, unedited `npm test` output captured against this repo's checked-in
test suite - 73 tests, 0 failures:

![npm test passing with 73 tests and 0 failures](docs/test-run.png)

## Example data used in this README

The hero screenshot above snapshots [`examples/specs/openai.json`](examples/specs/openai.json)
(shown below unmodified) alongside `examples/specs/anthropic.json`, then diffs
that baseline against a second snapshot taken after `rate_limits.rpm` was
lowered from `500` to `300` and `json_mode` was dropped from
`supported_features` - a stand-in for the kind of silent provider change this
tool is built to catch.

```json
{
  "provider": "openai",
  "models": [
    {
      "id": "gpt-4o",
      "context_length": 128000,
      "modalities": ["text", "image"],
      "supported_features": ["function_calling", "json_mode"],
      "rate_limits": { "rpm": 500, "tpm": 150000 }
    }
  ]
}
```

## Tags

`cli` `llm` `changelog` `monitoring` `ai-ops` `diffing`
