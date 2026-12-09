import {getPackageLintConfig, getPackConfigs} from 'tools';
import {defineConfig} from 'vite-plus';

const entry = {
  'index.react-client': 'src/index.react-client.tsx',
  'index.react-server': 'src/index.react-server.tsx',
  'navigation.react-client': 'src/navigation.react-client.tsx',
  'navigation.react-server': 'src/navigation.react-server.tsx',
  'server.react-client': 'src/server.react-client.tsx',
  'server.react-server': 'src/server.react-server.tsx',
  middleware: 'src/middleware.tsx',
  routing: 'src/routing.tsx',
  plugin: 'src/plugin.tsx',
  config: 'src/config.tsx',
  extractor: 'src/extractor.tsx',
  'extractor/extractionLoader': 'src/plugin/extractor/extractionLoader.tsx',
  'extractor/catalogLoader': 'src/plugin/catalog/catalogLoader.tsx'
};

// Since we're writing our code with ESM, we have to import e.g. from
// `next/link.js`. While this can be used in production, since Next.js 15
// this somehow causes hard reloads when `next/link.js` is imported and used to
// link to another page. There might be some optimizations happening in the
// background that we can't control. Due to this, it seems safer to update
// imports to a version that doesn't have `.js` suffix and let the bundler
// optimize them.
const stripNextImportExtension = {
  name: 'strip-next-import-extension',
  resolveId: {
    order: 'pre' as const,
    filter: {id: /^next\/\w+\.js$/},
    handler(id: string, importer: string | undefined) {
      // Declarations keep the `.js` suffix, since `next` has no `exports` map
      // and `moduleResolution: 'nodenext'` can't resolve `next/server`
      if (importer && /\.d\.[cm]?ts$/.test(importer)) return;
      return {id: id.slice(0, -'.js'.length), external: true};
    }
  }
};

export default defineConfig({
  lint: getPackageLintConfig({
    // Shims for consumers on `moduleResolution: 'node'`, not valid under
    // this package's tsconfig
    ignorePatterns: ['/*.d.ts', '/extractor/*.d.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              // Because:
              // - Avoid hardcoding the `locale` param
              // - Consumers should use next/root-params instead
              // - Avoid issues with `dynamicIO`
              name: 'next/navigation.js',
              importNames: ['useParams']
            }
          ]
        }
      ]
    }
  }),
  pack: [
    ...getPackConfigs({
      entry,
      unbundle: true,
      // Keep every package import external, including type-only imports
      // of dev dependencies like `webpack` in the emitted declarations
      deps: {neverBundle: true},
      // Drops imports of modules that are only left over from re-exports in
      // the emitted declarations
      treeshake: {moduleSideEffects: false},
      plugins: [stripNextImportExtension],
      inputOptions: {
        // Inlining a constant from another module leaves a bare import of
        // that module behind, which bundlers like esbuild warn about
        optimization: {inlineConst: false},
        // Directives like `'use client'` are kept in `unbundle` mode
        onLog(level, log, handler) {
          if (log.code === 'MODULE_LEVEL_DIRECTIVE') return;
          handler(level, log);
        }
      }
    }),
    // For `require('next-intl/plugin')` from a CommonJS `next.config.js`
    {
      entry: {plugin: 'src/plugin.tsx'},
      outDir: 'dist/cjs/development',
      format: 'cjs',
      failOnWarn: true,
      platform: 'node',
      target: 'es2022',
      define: {'process.env.NODE_ENV': JSON.stringify('development')},
      // Types for `require` come from `plugin.d.cts`
      dts: false,
      // The `@eloqnt/*` packages are ESM-only, so they're bundled to avoid
      // relying on `require(esm)` support in Node.js
      deps: {alwaysBundle: [/^@eloqnt\//]}
    }
  ]
});
