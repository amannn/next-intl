import getLintConfig from './getLintConfig.js';

/**
 * `vp lint` config for a published package: the base config plus stricter
 * rules for how modules import each other.
 *
 * @param {import('vite-plus/lint').OxlintConfig} [config]
 */
export default function getPackageLintConfig({rules, ...rest} = {}) {
  return getLintConfig({
    rules: {
      // Type-only imports and exports have to be marked as such, so that
      // bundlers can drop them without leaving side-effect imports behind
      'typescript/consistent-type-imports': 'error',
      'typescript/consistent-type-exports': 'error',
      'typescript/no-import-type-side-effects': 'error',
      'typescript/explicit-member-accessibility': 'error',
      ...rules
    },
    ...rest
  });
}
