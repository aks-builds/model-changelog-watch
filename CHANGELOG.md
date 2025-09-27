# Changelog

All notable changes to this project are documented in this file.

## [Unreleased]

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
