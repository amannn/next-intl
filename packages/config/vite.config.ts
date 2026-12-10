import {getPackConfig, getPackageLintConfig} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  lint: getPackageLintConfig(),
  pack: getPackConfig()
});
