# @eloqnt/format-po

## 0.1.3

### Patch Changes

- Read and write PO files with `@eloqnt/po-parser` (formerly `po-parser`). ([#2566](https://github.com/amannn/next-intl/pull/2566), [`4b0337f`](https://github.com/amannn/next-intl/commit/4b0337ffe974815cf3d8e57a06ad44bed96b48d5), [@amannn](https://github.com/amannn))

- Write each line of a multi-line description as its own `#.` comment, so the PO file can be read again. ([#2567](https://github.com/amannn/next-intl/pull/2567), [`1b980b7`](https://github.com/amannn/next-intl/commit/1b980b73015192fdc286a3ad653660d941eef1b9), [@amannn](https://github.com/amannn))
- Updated dependencies [[`4b0337f`](https://github.com/amannn/next-intl/commit/4b0337ffe974815cf3d8e57a06ad44bed96b48d5), [`1b980b7`](https://github.com/amannn/next-intl/commit/1b980b73015192fdc286a3ad653660d941eef1b9)]:
  - @eloqnt/po-parser@2.2.1

## 0.1.2

### Patch Changes

- Publish from the public [next-intl repository](https://github.com/amannn/next-intl), with provenance. ([#2484](https://github.com/amannn/next-intl/pull/2484), [`e06f4ee`](https://github.com/amannn/next-intl/commit/e06f4ee49e29ef033de3a044305b6c661291a2fe), [@amannn](https://github.com/amannn))
- Updated dependencies [[`e06f4ee`](https://github.com/amannn/next-intl/commit/e06f4ee49e29ef033de3a044305b6c661291a2fe)]:
  - @eloqnt/config@0.1.2

## 0.1.1

### Patch Changes

- 4b49621: References can carry an optional `column`, and PO files order messages that share a line by it, so their order no longer depends on the input order.
- Updated dependencies [4b49621]
  - @eloqnt/config@0.1.1

## 0.1.0

### Minor Changes

- 73ef929: Release as 0.1.0, so that a `^0.1.0` range picks up later 0.1.x releases.

### Patch Changes

- 73ef929: Depend on `@eloqnt/config` through a `^0.1.0` range, so a config patch release arrives without a release here.
- Updated dependencies [73ef929]
  - @eloqnt/config@0.1.0

## 0.0.6

### Patch Changes

- 9f98b5b: Publish under the MIT license, with a `LICENSE` file in the package.
- Updated dependencies [9f98b5b]
  - @eloqnt/config@0.0.3

## 0.0.5

### Patch Changes

- 8d5cc87: Throw a clear error when a PO file contains an empty `msgstr` but no source locale is known, instead of decoding the entry to an empty message.

## 0.0.4

### Patch Changes

- fc5d933: Preserve a PO file's reference style and header order on write: files that carry `path:line` references keep them, and an existing `Language` header stays where it is. New files still get path-only references.

## 0.0.3

### Patch Changes

- a60870e: Treat a blank catalog file as new, so it receives the current layout instead of being read as plain gettext.

## 0.0.2

### Patch Changes

- f75066f: Republish with the build output, which was missing from the initial release.
- Updated dependencies [f75066f]
  - @eloqnt/config@0.0.2

## 0.0.1

### Patch Changes

- 387596a: Initial release
- Updated dependencies [387596a]
  - @eloqnt/config@0.0.1
