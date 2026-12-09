/**
 * Base `vp lint` config: Oxlint's defaults plus React rules, with type-aware
 * linting and type checking. A `lint` block in a package's `vite.config.ts`
 * replaces the root one instead of merging with it, so every config builds on
 * this. Plugins, ignore patterns, options and rules passed in are added to the
 * defaults, other keys replace them.
 *
 * @param {import('vite-plus/lint').OxlintConfig} [config]
 * @returns {import('vite-plus/lint').OxlintConfig}
 */
export default function getLintConfig({
  plugins = [],
  ignorePatterns = [],
  options,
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
      typeCheck: true,
      denyWarnings: true,
      reportUnusedDisableDirectives: 'error',
      ...options
    },
    rules: {
      // Not in Oxlint's default category
      'react/rules-of-hooks': 'error',
      'eslint/no-console': ['error', {allow: ['warn', 'error']}],

      // Off until the code that existed before these rules is fixed
      'eslint/no-useless-escape': 'off',
      'react/immutability': 'off',
      'react/purity': 'off',
      'typescript/no-base-to-string': 'off',
      'typescript/no-duplicate-type-constituents': 'off',
      'typescript/no-floating-promises': 'off',
      'typescript/no-misused-spread': 'off',
      'typescript/no-unnecessary-condition': 'off',
      'typescript/no-useless-default-assignment': 'off',
      'typescript/restrict-template-expressions': 'off',
      'typescript/unbound-method': 'off',
      ...rules
    },
    ...rest
  };
}
