---
'use-intl': patch
'next-intl': patch
---

Speed up `t()` calls: plain messages resolve about 3x faster, and messages with arguments reuse their cached formatter without serializing all formats on every call.
