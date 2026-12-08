/**
 * Base `vp pack` config for a published package. Options passed in replace
 * the defaults per key.
 */
export default function getPackConfig(options) {
  return {
    failOnWarn: true,
    publint: {strict: true},
    attw: {level: 'error'},
    ...options
  };
}
