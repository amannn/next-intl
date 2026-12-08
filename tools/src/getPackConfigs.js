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
    target: 'es2022',
    define: {'process.env.NODE_ENV': JSON.stringify(env)},
    minify: env === 'production',
    dts: env === 'production',
    failOnWarn: true,
    // `vp pack` runs these once per package after all of its configs are
    // built, so enabling them here also covers e.g. next-intl's CJS build
    publint: env === 'production' && {strict: true},
    attw: env === 'production' && {
      profile: 'strict',
      level: 'error',
      ignoreRules: ['cjs-resolves-to-esm']
    },
    ...rest
  }));
}
