import {dirname, resolve} from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vitest/config';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      // Use real source file for `use-intl/format-message`
      'use-intl/format-message': resolve(__dirname, 'src/core/format-message/compile-format.ts')
    }
  },
  test: {
    environment: 'jsdom',
    setupFiles: './test/setup.ts',
    env: {
      TZ: 'Europe/Berlin'
    }
  }
});
