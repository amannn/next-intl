---
'use-intl': patch
'next-intl': patch
---

Speed up `t()` calls: plain messages resolve about 2x faster (about 3x with precompiled messages), and messages with arguments reuse their cached formatter without serializing all formats on every call.
