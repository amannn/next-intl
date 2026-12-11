import {getPackConfigs} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  pack: getPackConfigs({
    entry: {
      compile: 'src/compile.ts',
      format: 'src/format.ts'
    }
  }),
  test: {
    env: {TZ: 'Europe/Berlin'}
  }
});
