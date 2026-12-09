import {defineConfig} from 'vite-plus';
import {getPackageLintConfig} from './src/index.ts';

export default defineConfig({
  lint: getPackageLintConfig()
});
