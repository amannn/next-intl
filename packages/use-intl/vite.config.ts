import {getPackConfigs} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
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
