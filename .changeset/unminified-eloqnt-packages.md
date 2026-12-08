---
'@eloqnt/config': patch
'@eloqnt/extractor': patch
'@eloqnt/format-json': patch
'@eloqnt/format-po': patch
'@eloqnt/messages': patch
'@eloqnt/po-parser': patch
---

Publish readable, unminified code. These packages only run in Node.js at build time, so minifying them saved little and made stack traces and the published code harder to read. Behavior is unchanged.
