---
'use-intl': patch
'next-intl': patch
---

Fix the fallback of `format.list` for iterables other than arrays: if formatting fails, e.g. for a `Set`, the items are now joined with commas like for arrays instead of being returned as `[object Set]`.
