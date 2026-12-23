---
'@eloqnt/format-json': patch
'@eloqnt/messages': patch
'next-intl': patch
---

Throw an error if a messages file defines the same message more than once. Previously, the last definition was used and the others were silently dropped.
