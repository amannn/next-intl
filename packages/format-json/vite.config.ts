import {getPackConfig} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  pack: getPackConfig({entry: ['src/index.ts']})
});
