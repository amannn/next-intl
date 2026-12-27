---
'next-intl': patch
---

Serialize `undefined` and `null` values in `query` as empty strings in `useRouter`, `redirect` and `getPathname`, like `Link` does (`?page=` instead of `?page=undefined`)
