# Examples

Try it end to end:

```
node ../bin/mcw.js snapshot --specs ./specs --out ./snapshots
```

Then edit a value in `specs/openai.json` (bump `context_length`, drop a
feature, whatever), snapshot again on a later date, and run:

```
node ../bin/mcw.js changelog ./snapshots
```
