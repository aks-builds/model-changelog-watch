# model-changelog-watch

Track how LLM provider models silently change over time - context length,
modalities, supported features, rate limits - separate from pricing.

## Problem

Pricing trackers watch dollars. Almost nobody watches capabilities. Providers
routinely change context windows, add or drop modalities, tweak supported
features, and adjust rate limits without a formal deprecation notice. Teams
usually find out when a request that worked yesterday breaks in production.

## Solution

`model-changelog-watch` (`mcw`) snapshots structured JSON descriptions of
provider models that you maintain locally, stores dated snapshots, and diffs
consecutive snapshots into a human-readable changelog that flags exactly what
changed and where.

## Status

Early development.
