---
'next-intl': patch
---

Stay on the current page when `Link` receives an object `href` without a `pathname` (e.g. `{query: {page: 2}}`), instead of linking to `/enundefined?page=2`
