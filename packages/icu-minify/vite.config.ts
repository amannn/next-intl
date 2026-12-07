import {defineConfig} from 'vite-plus';

const entry = {compile: 'src/compile.tsx', format: 'src/format.tsx'};

function getPackConfig(env: 'development' | 'production') {
  return {
    entry,
    outDir: `dist/esm/${env}`,
    platform: 'neutral' as const,
    target: 'es2020',
    define: {'process.env.NODE_ENV': JSON.stringify(env)},
    minify: env === 'production',
    dts: false
  };
}

export default defineConfig({
  pack: [
    getPackConfig('development'),
    getPackConfig('production'),
    {entry, outDir: 'dist/types', platform: 'neutral', dts: {emitDtsOnly: true}}
  ]
});
