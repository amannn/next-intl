import {getPackConfig} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  pack: getPackConfig({entry: ['src/_internal.ts', 'src/_internal-codec.ts']})
});
