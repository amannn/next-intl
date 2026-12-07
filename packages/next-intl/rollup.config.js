import {getBuildConfig} from 'tools';

export default getBuildConfig({
  env: ['development'],
  input: {
    plugin: 'src/plugin.tsx'
  },
  output: {
    dir: 'dist/cjs/development',
    format: 'cjs',
    entryFileNames: '[name].cjs',
    chunkFileNames: '[name]-[hash].cjs',
    interop: 'compat'
  }
});
