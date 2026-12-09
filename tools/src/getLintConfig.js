/**
 * Base `vp lint` config: Oxlint's defaults plus React rules, with type-aware
 * linting. A `lint` block in a package's `vite.config.ts` replaces the root
 * one instead of merging with it, so every config builds on this. Plugins,
 * ignore patterns and rules passed in are added, other options replace the
 * defaults per key.
 */
export default function getLintConfig({
  plugins = [],
  ignorePatterns = [],
  rules,
  ...rest
} = {}) {
  return {
    plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'react', ...plugins],
    ignorePatterns: [
      '**/dist/**',
      '**/.next/**',
      '**/next-env.d.ts',
      ...ignorePatterns
    ],
    options: {
      typeAware: true,
      denyWarnings: true,
      reportUnusedDisableDirectives: 'error',
      respectEslintDisableDirectives: false
    },
    rules: {
      // Not in Oxlint's default category
      'react/rules-of-hooks': 'error',

      // Off until the code that existed before these rules is fixed
      'eslint/no-useless-escape': 'off',
      'react/immutability': 'off',
      'react/purity': 'off',
      'typescript/no-base-to-string': 'off',
      'typescript/no-duplicate-type-constituents': 'off',
      'typescript/no-floating-promises': 'off',
      'typescript/no-misused-spread': 'off',
      'typescript/no-useless-default-assignment': 'off',
      'typescript/restrict-template-expressions': 'off',
      'typescript/unbound-method': 'off',
      ...rules
    },
    ...rest
  };
}
