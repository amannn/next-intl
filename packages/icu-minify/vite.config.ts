import {getPackageLintConfig, getPackConfigs} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  lint: getPackageLintConfig(),
  pack: getPackConfigs({
    entry: {
      compile: 'src/compile.tsx',
      format: 'src/format.tsx'
    }
  })
});
