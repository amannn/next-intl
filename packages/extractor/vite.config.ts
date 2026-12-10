import {fileURLToPath} from 'url';
import {getPackageLintConfig, getPackConfig} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  lint: getPackageLintConfig(),
  pack: getPackConfig({entry: ['src/_internal.ts']}),
  test: {
    // Run against the source so module mocks (e.g. `fs/promises`) also apply
    // to the catalog code that lives in `@eloqnt/messages`.
    alias: {
      '@eloqnt/messages/_internal': fileURLToPath(
        new URL('../messages/src/_internal.ts', import.meta.url)
      )
    }
  }
});
