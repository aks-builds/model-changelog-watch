# Security Policy

This is a small personal-use CLI. If you find a security issue, please open
a GitHub issue describing the problem; there is no bug bounty program.

## Scope

- Core diffing/changelog logic operates only on local files you provide; it
  does not execute arbitrary code from spec files.
- `mcw fetch` performs live HTTP requests to URLs you configure. Treat any
  URL you pass to it as trusted input.
