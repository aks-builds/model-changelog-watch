# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

## [1.0.1] - 2026-07-17

### Fixed
- `table()` in `src/markdown.js` emitted a stray trailing blank line when given an empty rows array.

## [1.0.1] - 2026-07-07
### Fixed
- `mcw snapshot` without `--specs` crashed with a raw TypeError instead of a friendly error.
### Changed
- Added `repository`/`homepage`/`bugs` metadata to `package.json`.

## [1.0.0] - 2026-06-24
First stable release. CLI flags and output shapes documented in the README
are now considered stable; breaking CLI changes will bump the major version.

### Highlights
- `snapshot`, `diff`, `changelog`, `list`, and an optional `fetch` command.
- Severity-classified, per-provider, per-field diffing (including decomposed `rate_limits` and set-aware `modalities`/`supported_features`).
- `.mcwrc.json` / `--ignore` field filtering, `--since`/`--until` date filtering, `--severity` filtering.
- `--check` for CI, colorized output, a markdown changelog with a table of contents and per-section summary table.
- 60+ tests running entirely against local JSON fixtures - no network access required for the core test suite.

## [0.11.0] - 2026-05-27
### Added
- `docs/SPEC_FORMAT.md` and `FAQ.md`.
- `mcw --version`.
- Full round-trip integration test covering specs -> snapshot -> diff -> changelog.
### Fixed
- `mergeSpecs` now rejects duplicate model ids across spec files instead of silently overwriting one, and names both files involved.

## [0.10.0] - 2026-04-29
### Added
- `mcw list` now reports the snapshot count and date range.
- Colorized `mcw diff` output by severity, with `--color`/`--no-color` overrides.
- `mcw diff --check`, exiting non-zero when breaking changes are present (useful in CI).
- `args.js` supports `--flag=value` syntax.
- `CODE_OF_CONDUCT.md`.
### Fixed
- Two `NaN` numeric values were flagged as a false-positive change.

## [0.9.0] - 2026-03-29
### Added
- `.mcwrc.json` (`ignoreFields`) and a matching `--ignore` flag to silence noisy fields in diff/changelog output.
- `npm run test:watch`.
### Fixed
- Missing snapshot files produced a raw Node stack trace; now reported as a friendly `file not found` error.

## [0.8.0] - 2026-02-27
### Added
- `rate_limits` is now diffed per key (e.g. `rate_limits.rpm`) with its own delta, instead of one opaque object-level change.
- Changelog table of contents for multi-transition output, and a per-section change-count table.
- `mcw changelog --out <file> [--append]`.
- `SECURITY.md`.
### Fixed
- `mcw list` printed full absolute paths instead of filenames, leaking local filesystem layout.

## [0.7.0] - 2026-01-29
### Added
- `summarize()` and `mcw diff --summary-only` for quick added/removed/modified totals.
- `validate.js` schema checks, wired into `mergeSpecs` so malformed spec files fail fast with a filename-scoped error.
- `.nvmrc` pinning Node 18.

## [0.6.0] - 2025-12-29
### Added
- Every change is now classified with a severity (`breaking` or `info`); removed models, decreased numeric fields, dropped features/modalities, and lowered rate limits are all flagged breaking.
- `mcw changelog --severity breaking|info` filter.
- `TROUBLESHOOTING.md`.
### Fixed
- Changelog printed an empty heading with no explanation when there was nothing to report; it now says so explicitly.

## [0.5.0] - 2025-11-30
### Added
- Optional live fetch wrapper (`src/fetch.js`) and `mcw fetch --config` command, intentionally excluded from the test suite.
- GitHub Actions CI workflow running the test suite on Node 18.x and 20.x.
- `mistral` provider fixture.
### Changed
- Shared fixture-path helper (`test/helpers.js`) replaces repeated path.join() boilerplate across test files.

## [0.4.0] - 2025-10-29
### Added
- `--since`/`--until` date filtering for `mcw changelog`.
- Numeric fields (e.g. `context_length`) now report a signed delta on change.
- `examples/` walkthrough with sample spec files.
### Changed
- CLI argument parsing extracted into `src/args.js`.
### Fixed
- `package.json` was missing the `bin`/`files` fields needed for a global install.

## [0.3.0] - 2025-09-27
### Added
- Array-aware diffing for `modalities` and `supported_features`, reporting exactly what was added/removed.
- Changelog entries are now grouped by provider.
### Fixed
- Change output (models and fields) is now sorted deterministically across runs.

## [0.2.0] - 2025-08-24
### Added
- `mcw changelog` command generating a markdown changelog from a directory of dated snapshots.
- `mcw list` command for inspecting stored snapshots.
- `google` provider fixture and a `specs-v2` fixture set for realistic diff testing.
### Fixed
- Field-level diffing only iterated the old snapshot's keys, silently missing fields newly introduced in the new snapshot.

## [0.1.0] - 2025-07-31
### Added
- Initial spec merger (`mergeSpecs`) for combining provider JSON files into a snapshot.
- Basic snapshot comparison (`compareSnapshots`) detecting added, removed, and modified models.
- CLI entry point with `snapshot` and `diff` commands.
