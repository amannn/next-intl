---
'next-intl': patch
---

Only apply a localized pathname in the middleware if every param consists of regular segments in the target pathname (i.e. no empty, `.` or `..` segments).
