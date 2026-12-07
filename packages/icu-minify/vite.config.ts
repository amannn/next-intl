import {defineConfig} from 'vite-plus';

function getPackConfig(env: 'development' | 'production') {
  return {
    entry: {
      compile: 'src/compile.tsx',
      format: 'src/format.tsx'
    },
    outDir: `dist/esm/${env}`,
    platform: 'neutral' as const,
    target: 'es2020',
    define: {'process.env.NODE_ENV': JSON.stringify(env)},
    minify: env === 'production',
    dts: env === 'production'
  };
}

export default defineConfig({
  pack: [getPackConfig('development'), getPackConfig('production')]
});
