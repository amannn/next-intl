import {defineConfig} from 'vite-plus';

export default defineConfig({
  pack: {
    entry: ['src/_internal.ts', 'src/_internal-codec.ts'],
    minify: true,
    publint: {strict: true},
    failOnWarn: true,
    attw: {level: 'error'}
  }
});
