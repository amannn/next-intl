---
'@eloqnt/icu-minify': patch
'next-intl': patch
---

Support `j` in time skeletons (e.g. `{value, time, ::jmm}`) and plural offsets (e.g. `{count, plural, offset:1 …}`) in precompiled messages, which were silently ignored before
