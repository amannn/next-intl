---
'icu-minify': patch
'next-intl': patch
---

Return an empty string for a precompiled message that formats to nothing (e.g. `{count, plural, =0 {} other {# new}}` with `count: 0`), instead of an empty array that rendered the message key.
