# FAQ

**Does this replace a pricing tracker?**
No. It is deliberately scoped to capability/behavior drift (context length,
modalities, features, rate limits), not price.

**Does it call any provider APIs?**
Only if you explicitly run `mcw fetch --config <file>`. Everything else
operates on local JSON files you provide.

**What counts as a "breaking" change?**
Removed models, dropped modalities/features, and any numeric decrease
(context length, rate limits). Everything else is "info".
