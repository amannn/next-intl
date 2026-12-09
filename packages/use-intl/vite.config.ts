import {getPackageLintConfig, getPackConfigs} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  lint: getPackageLintConfig({
    // Shims for consumers on `moduleResolution: 'node'`, not valid under
    // this package's tsconfig
    ignorePatterns: ['/*.d.ts', '/format-message/*.d.ts'],
    // Off until the existing classes declare their member accessibility
    rules: {'typescript/explicit-member-accessibility': 'off'}
  }),
  pack: getPackConfigs({
    entry: {
      index: 'src/index.tsx',
      core: 'src/core.tsx',
      react: 'src/react.tsx',
      'format-message/index': 'src/core/format-message/index.tsx',
      'format-message/format-only': 'src/core/format-message/format-only.tsx'
    },
    deps: {
      // `createBaseTranslator` imports this via the package name, so that
      // next-intl's plugin can alias it to `format-only` when messages are
      // precompiled. The build can't resolve a self-import, so mark it as
      // external explicitly instead of relying on the fallback warning.
      neverBundle: ['use-intl/format-message']
    }
  })
});
