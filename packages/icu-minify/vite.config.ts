import {getPackageLintConfig, getPackConfigs} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  lint: getPackageLintConfig({
    // Shims for consumers on `moduleResolution: 'node'`, not valid under
    // this package's tsconfig
    ignorePatterns: ['/*.d.ts']
  }),
  pack: getPackConfigs({
    entry: {
      compile: 'src/compile.tsx',
      format: 'src/format.tsx'
    }
  })
});
