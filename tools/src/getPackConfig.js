/**
 * Base `vp pack` config for a published package. Options passed in replace
 * the defaults per key.
 *
 * @param {import('vite-plus/pack').PackUserConfig} [options]
 * @returns {import('vite-plus/pack').PackUserConfig}
 */
export default function getPackConfig(options) {
  return {
    failOnWarn: true,
    publint: {strict: true},
    attw: {level: 'error'},
    ...options
  };
}
