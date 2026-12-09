import {getPackageLintConfig, getPackConfig} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  lint: getPackageLintConfig(),
  pack: getPackConfig({entry: ['src/_internal.ts', 'src/_internal-codec.ts']})
});
