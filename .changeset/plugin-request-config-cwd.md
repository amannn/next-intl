---
'next-intl': patch
---

Find the default `(src/)i18n/request` with Turbopack also when Next.js runs from another directory than the app (e.g. `next build apps/web` from a monorepo root). If no request config is found, the error now lists the supported paths in all cases.
