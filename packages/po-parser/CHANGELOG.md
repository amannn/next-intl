# @eloqnt/po-parser

Releases before 2.2.1 were published as [`po-parser`](https://www.npmjs.com/package/po-parser).

## [2.2.0](https://github.com/amannn/po-parser/compare/v2.1.1...v2.2.0) (2026-08-14)

### Features

- Support parsing multi-line strings ([#8](https://github.com/amannn/po-parser/issues/8)) ([1177f68](https://github.com/amannn/po-parser/commit/1177f684c34bb153f45efdeb196c8f98e33ec89b))

## [2.1.1](https://github.com/amannn/po-parser/compare/v2.1.0...v2.1.1) (2025-12-29)

### Bug Fixes

- Retry publish ([25ba9eb](https://github.com/amannn/po-parser/commit/25ba9eb7f5ae91ffc7d3720981d32cbf64b922c6))

## [2.1.0](https://github.com/amannn/po-parser/compare/v2.0.0...v2.1.0) (2025-12-29)

### Features

- Reference line number support ([#7](https://github.com/amannn/po-parser/issues/7)) ([87e2aa3](https://github.com/amannn/po-parser/commit/87e2aa31ed17e0519b07f1b988201ac6cb332f64))

## [2.0.0](https://github.com/amannn/po-parser/compare/v1.0.2...v2.0.0) (2025-12-10)

### ⚠ BREAKING CHANGES

- Replace `Message` with `Entry` type and use PO spec terminology (#4)

### Code Refactoring

- Replace `Message` with `Entry` type and use PO spec terminology ([#4](https://github.com/amannn/po-parser/issues/4)) ([fffca3c](https://github.com/amannn/po-parser/commit/fffca3c0d2542bf0ad3487894f8049c1bdfe8939))

## [1.0.2](https://github.com/amannn/po-parser/compare/v1.0.1...v1.0.2) (2025-11-25)

### Bug Fixes

- Handle encoding of special chars ([#3](https://github.com/amannn/po-parser/issues/3)) ([ed3eed0](https://github.com/amannn/po-parser/commit/ed3eed077ba774b441ab7b4726bffa232bc3bfed))

## [1.0.1](https://github.com/amannn/po-parser/compare/v1.0.0...v1.0.1) (2025-11-24)

### Bug Fixes

- Add publish step for CI ([3088b6b](https://github.com/amannn/po-parser/commit/3088b6b625b86d600e659f18532935ec7016816f))

## 2.2.1

### Patch Changes

- First release under this name, moved from [`po-parser`](https://www.npmjs.com/package/po-parser) with the same API. ([#2566](https://github.com/amannn/next-intl/pull/2566), [`4b0337f`](https://github.com/amannn/next-intl/commit/4b0337ffe974815cf3d8e57a06ad44bed96b48d5), [@amannn](https://github.com/amannn))

- Write each line of a multi-line description as its own `#.` comment, so the PO file can be read again. ([#2567](https://github.com/amannn/next-intl/pull/2567), [`1b980b7`](https://github.com/amannn/next-intl/commit/1b980b73015192fdc286a3ad653660d941eef1b9), [@amannn](https://github.com/amannn))

## 1.0.0 (2025-11-24)

### Features

- Add support for flags ([6d10055](https://github.com/amannn/po-parser/commit/6d10055702bfb3f6088ee583f87e7495b8c3986c))
- Initial implementation ([1f0dcd3](https://github.com/amannn/po-parser/commit/1f0dcd3268d79a4f810f4c3bd3584afd0027d438))
