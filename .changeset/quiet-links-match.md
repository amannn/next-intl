---
'next-intl': patch
---

Fix alternate links containing placeholders like `[slug]` instead of the actual values when a localized pathname with non-ASCII characters and params is requested (e.g. `/ja/ユーザー/1`)
