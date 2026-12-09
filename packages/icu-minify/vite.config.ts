import {getPackageLintConfig, getPackConfigs} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  lint: getPackageLintConfig({
    // Entry points for `moduleResolution: 'node'`, these point at the build
    // output
    ignorePatterns: ['/*.d.ts']
  }),
  pack: getPackConfigs({
    entry: {
      compile: 'src/compile.tsx',
      format: 'src/format.tsx'
    }
  })
});
