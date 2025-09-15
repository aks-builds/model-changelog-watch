# Contributing

Thanks for considering a contribution to model-changelog-watch.

## Development

```
npm test
```

## Guidelines

- Core diffing/changelog logic must stay network-free and operate only on local JSON fixtures.
- Add or update fixtures under `test/fixtures/` when changing comparison behavior.
- Keep CLI output stable; add flags rather than changing default output shape.
