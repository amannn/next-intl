---
'next-intl': patch
'@eloqnt/messages': patch
---

Fix cases where `useExtracted` overwrote translations that were edited in a messages file while `next dev` is running, e.g. after moving an older file into place
