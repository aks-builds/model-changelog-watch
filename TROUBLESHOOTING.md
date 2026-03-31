# Troubleshooting

## "No spec files (*.json) found in ..."
Your `--specs` directory has no `*.json` files, or the path is wrong.

## `mcw fetch` hangs or fails
`mcw fetch` makes live network requests and is not covered by the test
suite. Check your `--config` file's URLs and your network connection.

## Changelog looks empty
`mcw changelog` only reports a difference when there is at least one field
change between two consecutive snapshots. If nothing changed, it says so
explicitly.

## Everything is tagged "breaking" and it's noisy
Use `mcw changelog <dir> --severity info` to see only non-breaking changes,
or `--severity breaking` to focus on what actually needs attention.

## Too many noisy field changes
Add a `.mcwrc.json` with `"ignoreFields"` (e.g. `generated_at`) to your
working directory, or pass `--ignore field1,field2` on the command line.
