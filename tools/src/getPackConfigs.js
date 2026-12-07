/**
 * Two `vp pack` configs for a published package: `development` keeps the
 * output readable, `production` is minified and emits the types. Consumers
 * pick one via the `development` export condition.
 */
export default function getPackConfigs({entry, ...rest}) {
  return ['development', 'production'].map((env) => ({
    entry,
    outDir: `dist/esm/${env}`,
    platform: 'neutral',
    target: 'es2020',
    define: {'process.env.NODE_ENV': JSON.stringify(env)},
    minify: env === 'production',
    dts: env === 'production',
    ...rest
  }));
}
