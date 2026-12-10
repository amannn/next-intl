import {fileURLToPath} from 'url';
import {getPackageLintConfig, getPackConfigs} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  lint: getPackageLintConfig({
    // Entry points for `moduleResolution: 'node'`
    ignorePatterns: ['/*.d.ts', '/format-message/*.d.ts'],
    // Off until the existing classes declare their member accessibility
    rules: {'typescript/explicit-member-accessibility': 'off'}
  }),
  pack: getPackConfigs({
    entry: {
      index: 'src/index.ts',
      core: 'src/core.ts',
      react: 'src/react.ts',
      'format-message/index': 'src/core/format-message/index.ts',
      'format-message/format-only': 'src/core/format-message/format-only.ts'
    },
    deps: {
      // `createBaseTranslator` imports this via the package name, so that
      // next-intl's plugin can alias it to `format-only` when messages are
      // precompiled. The build can't resolve a self-import, so mark it as
      // external explicitly instead of relying on the fallback warning.
      neverBundle: ['use-intl/format-message']
    }
  }),
  test: {
    environment: 'jsdom',
    // Creates jsdom once per worker instead of once per test file (threads
    // would share the process time zone and ignore `env.TZ`)
    pool: 'vmForks',
    setupFiles: './test/setup.ts',
    env: {TZ: 'Europe/Berlin'},
    alias: {
      // Use real source file for `use-intl/format-message`
      'use-intl/format-message': fileURLToPath(
        new URL('src/core/format-message/compile-format.ts', import.meta.url)
      )
    }
  }
});
