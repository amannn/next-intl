import {defineConfig} from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/index.ts'],
    minify: true,
    publint: {strict: true},
    failOnWarn: true,
    attw: {level: 'error'}
  }
});
