# Contributing

Thanks for considering a contribution to model-changelog-watch.

## Development

```
npm ci
npm test
```

## Regenerating the demo screenshot

`docs/screenshot.png` is a real terminal capture of:

```
node bin/mcw.js changelog test/fixtures/snapshots
```

Recapture it if the sample output in `examples/sample-changelog.md` changes.

## Guidelines

- Core diffing/changelog logic must stay network-free and operate only on local JSON fixtures.
- Add or update fixtures under `test/fixtures/` when changing comparison behavior.
- Keep CLI output stable; add flags rather than changing default output shape.

## Stability

As of 1.0.0, CLI flags and output shapes documented in the README are
considered stable. Breaking CLI changes will bump the major version.
