---
'use-intl': patch
---

Fix the fallback of `format.list` for iterables other than arrays: if formatting fails for a `Set`, the items are now returned instead of `[object Set]`.
