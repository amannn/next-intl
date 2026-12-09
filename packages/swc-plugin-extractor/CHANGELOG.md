# @eloqnt/swc-plugin-extractor

Releases before 4.15.3 were published as [`next-intl-swc-plugin-extractor`](https://www.npmjs.com/package/next-intl-swc-plugin-extractor).

## 4.15.3

### Patch Changes

- First release under this name, moved from [`next-intl-swc-plugin-extractor`](https://www.npmjs.com/package/next-intl-swc-plugin-extractor) with the same plugin. ([#2587](https://github.com/amannn/next-intl/pull/2587), [`a8c9688`](https://github.com/amannn/next-intl/commit/a8c96889f9c8e1efb19d5a0acdc58fedab9f0462), [@amannn](https://github.com/amannn))

## 4.15.2

### Patch Changes

- Build the Wasm binary reproducibly, so a published version can be verified against its source. ([#2559](https://github.com/amannn/next-intl/pull/2559), [`56f7502`](https://github.com/amannn/next-intl/commit/56f75029dee69eb9ed4ce69b2984f70a8ff3ad41), [@amannn](https://github.com/amannn))

## 4.15.1 (2026-11-12)

### Bug Fixes

* Point docs links in error messages to their current URLs ([#2466](https://github.com/amannn/next-intl/issues/2466)) ([b3941b2](https://github.com/amannn/next-intl/commit/b3941b20561dcdd4e25dc1be5a730825df3e0125)) – by @amannn

## 4.15.0 (2026-11-11)

### Features

* `next-intl@4.15` ([#2452](https://github.com/amannn/next-intl/issues/2452)) ([8073942](https://github.com/amannn/next-intl/commit/80739428e1f7075517ab82a29f20d5e235b6d561)) – by @amannn

## 4.14.10 (2026-11-10)

### Bug Fixes

* Support built-in date, time and number styles in precompiled messages ([#2459](https://github.com/amannn/next-intl/issues/2459)) ([761b09b](https://github.com/amannn/next-intl/commit/761b09b49beab136a80851c08a8b0d3602025b6a)) – by @amannn

## 4.14.9 (2026-10-02)

### Bug Fixes

* Improvements for `useExtracted` ([#2431](https://github.com/amannn/next-intl/issues/2431)) ([0454168](https://github.com/amannn/next-intl/commit/0454168ca3ad22ffee095c4941f2c5679433880e)) – by @amannn

## 4.14.8 (2026-09-29)

### Bug Fixes

* Keep source order for `useExtracted` messages on the same line ([#2426](https://github.com/amannn/next-intl/issues/2426)) ([3ef2e6a](https://github.com/amannn/next-intl/commit/3ef2e6afc33ca5c541890f14f7b71a16357d98f6)) – by @amannn

## 4.14.7 (2026-09-24)

### Bug Fixes

* Add optional `@types/react` peer dependency to support global virtual stores of package managers ([#2421](https://github.com/amannn/next-intl/issues/2421)) ([8df0500](https://github.com/amannn/next-intl/commit/8df05005fb91e438f18f32c865ed0865737a604a)) – by @unrevised6419

## 4.14.6 (2026-09-21)

### Bug Fixes

* Emit source ranges for `useTranslations` key references in SWC plugin ([#2420](https://github.com/amannn/next-intl/issues/2420)) ([5209b97](https://github.com/amannn/next-intl/commit/5209b973fd60a4664c8c6e25771988bbd7eb10c6)) – by @amannn

## 4.14.5 (2026-09-14)

### Bug Fixes

* Avoid reading the pathname in `useRouter` and `Link` to work better with Cache Components ([#2415](https://github.com/amannn/next-intl/issues/2415)) ([ed97a92](https://github.com/amannn/next-intl/commit/ed97a92d1592baf1babea05b618dc4bb663c45c1)) – by @amannn

## 4.14.4 (2026-09-11)

### Bug Fixes

* Improve base path detection for setting a cookie ([#2410](https://github.com/amannn/next-intl/issues/2410)) ([f04681d](https://github.com/amannn/next-intl/commit/f04681d2121d850649f5f4fae5232100d78c143f)) – by @soroush5

## 4.14.3 (2026-09-10)

### Bug Fixes

* Keep `$` patterns in route param values literally ([#2406](https://github.com/amannn/next-intl/issues/2406)) ([a97b35e](https://github.com/amannn/next-intl/commit/a97b35e97c4d14248b06d34de6a29c27c400067b)) – by @soroush5

## 4.14.2 (2026-09-01)

### Bug Fixes

* Allow `@eloqnt/*` patches to resolve by moving to `^0.1.0` ranges ([#2398](https://github.com/amannn/next-intl/issues/2398)) ([4d18120](https://github.com/amannn/next-intl/commit/4d18120bf3c14ad2beda836659c6854a03c4f368)) – by @amannn

## 4.14.1 (2026-08-28)

### Bug Fixes

* Unbreak `experimental.messages` without a `messages.sourceLocale` ([#2395](https://github.com/amannn/next-intl/issues/2395)) ([67fca94](https://github.com/amannn/next-intl/commit/67fca941e943e8fa273fbc8a7f362354f6804d35)) – by @amannn

## 4.14.0 (2026-08-27)

### Features

* `useExtracted` improvements ([#2346](https://github.com/amannn/next-intl/issues/2346)) ([4ccf3b8](https://github.com/amannn/next-intl/commit/4ccf3b80a143c192ccfbe576817e2e7fe98aec24)) – by @amannn

## 4.13.7 (2026-08-17)

### Bug Fixes

* Pin `@swc/core` to a range that is compatible with the extractor plugin ([#2389](https://github.com/amannn/next-intl/issues/2389)) ([a37d8aa](https://github.com/amannn/next-intl/commit/a37d8aaec094620cc1f8c345023db833eeebbbed)) – by @amannn

## 4.13.6 (2026-08-10)

### Bug Fixes

* Deprecate `requestLocale` param of `getRequestConfig` ([#2380](https://github.com/amannn/next-intl/issues/2380)) ([ae770af](https://github.com/amannn/next-intl/commit/ae770af84983fdd2ed8f9a3d9acca5a7275b2b0f)) – by @amannn

## 4.13.5 (2026-08-04)

### Bug Fixes

* Deprecate `setRequestLocale` and add blog post on `next/root-params` ([#1632](https://github.com/amannn/next-intl/issues/1632)) ([1446d0d](https://github.com/amannn/next-intl/commit/1446d0d21534958644a1c81af0a0854544f21900)) – by @amannn

## 4.13.4 (2026-07-23)

### Bug Fixes

* Avoid `usePathname()` reads for non-locale-switching links, avoiding unnecessary `<Suspense>` wrappers with partial prefetching ([#2362](https://github.com/amannn/next-intl/issues/2362)) ([82de47f](https://github.com/amannn/next-intl/commit/82de47fb87adddb1f75dae6ac3321f9b95f62269)) – by @ceolinwill

## 4.13.3 (2026-07-21)

### Bug Fixes

* Next.js 16.3 compatibility preparation (only update locale cookie for document requests and not prefetches) ([#2355](https://github.com/amannn/next-intl/issues/2355)) ([0555ace](https://github.com/amannn/next-intl/commit/0555aceebb2efddcdbef1062130daf1d0c146164)) – by @amannn

## 4.13.2 (2026-07-10)

### Bug Fixes

* Correctly format plural/select branches that are only `#` or empty ([#2356](https://github.com/amannn/next-intl/issues/2356)) ([cc34d9a](https://github.com/amannn/next-intl/commit/cc34d9acd015937e462a5af93638af8fe5454ef7)) – by @spokodev

## 4.13.1 (2026-06-30)

### Bug Fixes

* Handle ICU escape sequences around `<` consistently in dev and production ([#2352](https://github.com/amannn/next-intl/issues/2352)) ([4025d1f](https://github.com/amannn/next-intl/commit/4025d1f106ce245ad2887449001e626bee76402f)) – by @amannn

## 4.13.0 (2026-05-28)

### Features

* Use URL-safe base64 for auto-generated message keys of `useExtracted` ([#2330](https://github.com/amannn/next-intl/issues/2330)) ([a003d3a](https://github.com/amannn/next-intl/commit/a003d3ae81819a5ba646daed0f45f3106e1eee1b)) – by @spokodev

## 4.12.0 (2026-05-13)

### Features

* Improvements for `useExtracted` ([#2316](https://github.com/amannn/next-intl/issues/2316)) ([bff2f96](https://github.com/amannn/next-intl/commit/bff2f966fc906e13075e8b2066ba33c1163980cf)) – by @amannn

## 4.11.2 (2026-05-11)

### Bug Fixes

* Revert x-forwarded-host redirect domain change ([#2322](https://github.com/amannn/next-intl/issues/2322)) ([eb3a6a4](https://github.com/amannn/next-intl/commit/eb3a6a4eb26a6e0c02a297efbe1b139983faae4e)) – by @amannn

## 4.11.1 (2026-05-08)

### Bug Fixes

* Avoid watchers for detached telemetry process ([#2319](https://github.com/amannn/next-intl/issues/2319)) ([ff77a3d](https://github.com/amannn/next-intl/commit/ff77a3df639ca1afddf7d15254986c552ed328b8)) – by @amannn

## 4.11.0 (2026-04-28)

### Features

* Add `displayName` to `useFormatter` ([#2285](https://github.com/amannn/next-intl/issues/2285)) ([3666aa8](https://github.com/amannn/next-intl/commit/3666aa87c21348980e24c1078f23e7e9fe60a41d)) – by @roderickhsiao

## 4.10.1 (2026-04-28)

### Bug Fixes

* Set redirect domain if `x-forwarded-host` header exists ([#2281](https://github.com/amannn/next-intl/issues/2281)) ([70d35db](https://github.com/amannn/next-intl/commit/70d35dbfdb19edc24be39d5f455ff754fceac85c)) – by @FourwingsY

## 4.10.0 (2026-04-28)

### Features

* Add per-domain `localePrefix` override support ([#2273](https://github.com/amannn/next-intl/issues/2273)) ([3e9febf](https://github.com/amannn/next-intl/commit/3e9febfc14f26d3f13ae0c20059c78028c22d50d)) – by @frankmatheron

## 4.9.2 (2026-04-27)

### Bug Fixes

* Prototype safety guards for `precompile: true` ([#2307](https://github.com/amannn/next-intl/issues/2307)) ([c0bf0ee](https://github.com/amannn/next-intl/commit/c0bf0ee42abb38926dee51474a80b9982b3acb2f)) – by @amannn

## 4.9.1 (2026-04-10)

### Bug Fixes

* Improve middleware pathname validation ([#2304](https://github.com/amannn/next-intl/issues/2304)) ([1c80b66](https://github.com/amannn/next-intl/commit/1c80b668aa6d853f470319eec10a3f61e78a70e6)) – by @amannn

## 4.9.0 (2026-04-01)

### Features

* Support `transitionTypes` on `Link` ([#2302](https://github.com/amannn/next-intl/issues/2302)) ([02811f5](https://github.com/amannn/next-intl/commit/02811f5dd5f31753d742632082874b6e3e3667f6)) – by @amannn

## 4.8.4 (2026-03-31)

### Bug Fixes

* Remove TypeScript peer dependency and update examples to TypeScript v6 ([#2293](https://github.com/amannn/next-intl/issues/2293)) ([5e7bcd7](https://github.com/amannn/next-intl/commit/5e7bcd743994f8a3ccfd904d7969f4543950cd0a)) – by @wojtekmaj

## 4.8.3 (2026-02-16)

### Bug Fixes

* Update `@formatjs/intl-localematcher` ([#2265](https://github.com/amannn/next-intl/issues/2265)) ([196f1f3](https://github.com/amannn/next-intl/commit/196f1f3093fa629c8379c67ac1f67cf0f4906dc0)) – by @amannn

## 4.8.2 (2026-02-02)

### Bug Fixes

* Avoid throwing config errors for non-Next.js consumers of `next.config.ts` ([#2245](https://github.com/amannn/next-intl/issues/2245)) ([f57800e](https://github.com/amannn/next-intl/commit/f57800ecd43ab9ab928a6c3839e24fed68bc6d24)) – by @amannn

## 4.8.1 (2026-01-30)

### Bug Fixes

* Fix `precompile` alias on Windows ([#2237](https://github.com/amannn/next-intl/issues/2237)) ([8e7151a](https://github.com/amannn/next-intl/commit/8e7151aec3a5d50ec7b431175fa89739c0238bb5)) – by @amannn

## 4.8.0 (2026-01-28)

### Features

* Ahead-of-time compilation for messages ([#2220](https://github.com/amannn/next-intl/issues/2220)) ([02149c1](https://github.com/amannn/next-intl/commit/02149c19ee52a581fdc52f3160550bf957256488)) – by @amannn

## 4.7.0 (2026-01-01)

### Features

* Improvements for `useExtracted` ([#2200](https://github.com/amannn/next-intl/issues/2200)) ([ebc5e43](https://github.com/amannn/next-intl/commit/ebc5e43e41be1712f621ed6d19d752bcf993e163)) – by @amannn

## 4.6.1 (2025-12-16)

### Bug Fixes

* Improvements for `useExtracted` ([#2176](https://github.com/amannn/next-intl/issues/2176)) ([3937e44](https://github.com/amannn/next-intl/commit/3937e449c4adcc1e6d308d76aa69787daba59cdc)) – by @amannn

## 4.6.0 (2025-12-12)

### Features

* Custom formats for `useExtracted`, consistency fixes for file references, pruning of messages and sorting of keys ([#2155](https://github.com/amannn/next-intl/issues/2155)) ([c02818e](https://github.com/amannn/next-intl/commit/c02818ed97f78521e9ef6a3ee8c936336f61aaa8)) – by @amannn

## 4.5.8 (2025-12-03)

### Bug Fixes

* Improvements for `useExtracted` ([#2152](https://github.com/amannn/next-intl/issues/2152)) ([9b7c9fe](https://github.com/amannn/next-intl/commit/9b7c9fe73af2cccf20b25ad009a835db432df1df)) – by @amannn

## 4.5.7 (2025-12-01)

### Bug Fixes

* Skip `accept-language` parsing when locale cookie is already present ([#2143](https://github.com/amannn/next-intl/issues/2143)) ([0d1331b](https://github.com/amannn/next-intl/commit/0d1331b4bc0cd1da5a24bdda10977c353f3133cf)), closes [#2116](https://github.com/amannn/next-intl/issues/2116) – by @lxup

## 4.5.6 (2025-11-27)

### Bug Fixes

* Improvements for `useExtracted` ([#2133](https://github.com/amannn/next-intl/issues/2133)) ([5397c49](https://github.com/amannn/next-intl/commit/5397c49bc886fb2c8e44ac2f0e417d8a6f78811e)) – by @amannn

## 4.5.5 (2025-11-19)

### Bug Fixes

* Move SWC cache to `node_modules` ([#2120](https://github.com/amannn/next-intl/issues/2120)) ([0ba9105](https://github.com/amannn/next-intl/commit/0ba91054df2f40eae69eb4f4fa7e7455b3c8d9f2)) – by @amannn

## 4.5.4 (2025-11-19)

### Bug Fixes

* Move AST transformer of `useExtracted` to SWC plugin & handle source maps ([#2114](https://github.com/amannn/next-intl/issues/2114)) ([e63fbc5](https://github.com/amannn/next-intl/commit/e63fbc5951b538a3ca1d0ae77c93d5bddcf1e47e)) – by @amannn
