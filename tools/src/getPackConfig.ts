import type {PackUserConfig} from 'vite-plus/pack';

/**
 * Base `vp pack` config for a published package. Options passed in replace
 * the defaults per key.
 */
export default function getPackConfig(options?: PackUserConfig): PackUserConfig {
  return {
    failOnWarn: true,
    // Same compiler as the type check of `vp lint`, so packages don't need
    // their own `typescript`
    dts: {generator: 'tsrs'},
    publint: {strict: true},
    attw: {level: 'error'},
    ...options
  };
}
