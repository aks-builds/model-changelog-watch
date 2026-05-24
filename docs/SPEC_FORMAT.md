# Spec File Format

Each provider spec is a JSON file:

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

- `provider` (string, required) - used as the namespace prefix for the merged model key (`provider/id`).
- `models` (array, required) - one entry per model.
  - `id` (string, required) - must be unique across all spec files in a `--specs` directory.
  - `context_length` (number) - diffed numerically, with a signed delta.
  - `modalities` (string array) - diffed as a set; order does not matter.
  - `supported_features` (string array) - diffed as a set; order does not matter.
  - `rate_limits` (object of numbers) - diffed per key (e.g. `rate_limits.rpm`).

Any other field is diffed as an opaque value (deep-equal via JSON comparison).

## A note on large spec sets

`mergeSpecs` reads every `*.json` file in the `--specs` directory into
memory once per run. For a few dozen provider files this is instant; there
is no batching or streaming, since spec files are small and typically
checked into version control alongside the rest of your project.
