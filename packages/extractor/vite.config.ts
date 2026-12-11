import {fileURLToPath} from 'url';
import {getPackConfig} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  pack: getPackConfig({entry: ['src/_internal.ts']}),
  test: {
    // The first extraction in a test file compiles the SWC plugin, which can
    // take more than the default 5s while CI builds the apps in parallel
    testTimeout: 10_000,

    // Run against the source so module mocks (e.g. `fs/promises`) also apply
    // to the catalog code that lives in `@eloqnt/messages`.
    alias: {
      '@eloqnt/messages/_internal': fileURLToPath(
        new URL('../messages/src/_internal.ts', import.meta.url)
      )
    }
  }
});
