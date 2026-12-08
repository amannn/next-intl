---
'icu-minify': minor
---

Build the package with `vp pack` (Rolldown and Oxc) instead of Rollup and Babel, to modernize the tooling. The published code is equivalent: same entry points, exports and types, so no changes are needed. Type declarations now live next to the production build in `dist/esm/production` instead of `dist/types`, which only matters if you imported from `dist/types` directly.
