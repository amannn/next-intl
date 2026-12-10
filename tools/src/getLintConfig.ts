import type {OxlintConfig} from 'vite-plus/lint';

/**
 * Base `vp lint` config: Oxlint's defaults plus React rules, with type-aware
 * linting and type checking. A `lint` block in a package's `vite.config.ts`
 * replaces the root one instead of merging with it, so every config builds on
 * this. Plugins, ignore patterns, options and rules passed in are added to the
 * defaults, other keys replace them.
 */
export default function getLintConfig({
  plugins = [],
  ignorePatterns = [],
  options,
  rules,
  ...rest
}: OxlintConfig = {}): OxlintConfig {
  return {
    plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'react', ...plugins],
    ignorePatterns: ['**/dist/**', '**/.next/**', '**/next-env.d.ts', ...ignorePatterns],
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
      // Oxfmt sorts the import declarations, this sorts the names inside them
      'eslint/sort-imports': ['error', {ignoreDeclarationSort: true, ignoreCase: true}],
      'typescript/no-unnecessary-condition': [
        'error',
        {allowConstantLoopConditions: 'only-allowed-literals'}
      ],

      // False positives for destructured callbacks typed with method syntax
      'typescript/unbound-method': 'off',
      ...rules
    },
    ...rest
  };
}
