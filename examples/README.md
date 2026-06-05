# Examples

Try it end to end:

```
node ../bin/mcw.js snapshot --specs ./specs --out ./snapshots
```

Then edit a value in `specs/openai.json` (bump `context_length`, drop a
feature, whatever), snapshot again on a later date, and run:

```
node ../bin/mcw.js changelog ./snapshots
node ../bin/mcw.js changelog ./snapshots --out CHANGELOG.snapshots.md --append
node ../bin/mcw.js diff ./snapshots/snapshot-<old>.json ./snapshots/snapshot-<new>.json --check
```

`.mcwrc.json` in this directory ignores the noisy `generated_at` field; copy
it into your own specs directory if you want the same behavior.
