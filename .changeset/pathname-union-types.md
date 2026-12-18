---
'next-intl': patch
---

Accept a `pathname` that is a union of more than 25 pathnames in `Link`, `useRouter`, `getPathname`, `redirect` and `permanentRedirect` (e.g. pathnames from a navigation config), as long as all of them have the same dynamic segments (same names, kinds and order) or none. Previously, TypeScript reported an error for such unions, since it compared a union-typed `pathname` against each pathname separately and gives up beyond 25 pathnames. Unions of more than 25 pathnames with different dynamic segments are still subject to this TypeScript limit. If you added `@ts-expect-error` for a union that is now accepted, TypeScript reports it as unused and it can be removed. Since pathnames with the same dynamic segments now share one member of the href type, a type that selects a member by its pathname (e.g. `Extract<ComponentProps<typeof Link>['href'], {pathname: '/about'}>`) no longer finds one.
