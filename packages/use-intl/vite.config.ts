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
      // Inlined by the previous build too, kept for identical output
      alwaysBundle: [/^icu-minify\//],
      neverBundle: [
        'use-intl/format-message',
        'use-intl/format-message/format-only'
      ]
    }
  })
});
