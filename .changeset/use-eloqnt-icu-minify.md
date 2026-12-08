---
'next-intl': patch
'use-intl': patch
---

Depend on `@eloqnt/icu-minify` (formerly `icu-minify`) for precompiled messages. If you [precompile messages manually](https://next-intl.dev/docs/usage/plugin#precompile-runtime-messages), import `compile` from `@eloqnt/icu-minify/compile` instead and add `@eloqnt/icu-minify` to your dependencies, since `next-intl` no longer installs `icu-minify`.
