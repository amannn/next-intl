import {getPackConfigs} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  pack: getPackConfigs({
    entry: {
      compile: 'src/compile.tsx',
      format: 'src/format.tsx'
    }
  })
});
