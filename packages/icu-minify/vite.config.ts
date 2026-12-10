import {getPackConfigs, getPackageLintConfig} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  lint: getPackageLintConfig({
    // Entry points for `moduleResolution: 'node'`
    ignorePatterns: ['/*.d.ts']
  }),
  pack: getPackConfigs({
    entry: {
      compile: 'src/compile.ts',
      format: 'src/format.ts'
    }
  })
});
