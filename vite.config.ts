import {defineConfig} from 'vite-plus';

export default defineConfig({
  fmt: {
    singleQuote: true,
    bracketSpacing: false,
    trailingComma: 'none',
    sortImports: {newlinesBetween: false},
    sortTailwindcss: true,
    ignorePatterns: [
      '**/CHANGELOG.md',
      '**/next-env.d.ts',
      'packages/swc-plugin-extractor/tests/fixture/**'
    ]
  },
  lint: {
    plugins: ['eslint', 'typescript', 'unicorn', 'oxc', 'react'],
    ignorePatterns: [
      '**/dist/**',
      '**/.next/**',
      '**/next-env.d.ts',
      'packages/swc-plugin-extractor/tests/fixture/**',

      // Entry points for `moduleResolution: 'node'`
      'packages/icu-minify/*.d.ts',
      'packages/next-intl/*.d.ts',
      'packages/next-intl/extractor/*.d.ts',
      'packages/use-intl/*.d.ts',
      'packages/use-intl/format-message/*.d.ts'
    ],
    options: {
      typeAware: true,
      typeCheck: true,
      denyWarnings: true,
      reportUnusedDisableDirectives: 'error'
    },
    rules: {
      // Not in Oxlint's default category
      'react/rules-of-hooks': 'error',
      'eslint/no-console': ['error', {allow: ['warn', 'error']}],
      'typescript/no-unnecessary-condition': [
        'error',
        {allowConstantLoopConditions: 'only-allowed-literals'}
      ],

      // Oxfmt sorts the import declarations, this sorts the names inside them
      'eslint/sort-imports': ['error', {ignoreDeclarationSort: true, ignoreCase: true}],

      // False positives for destructured callbacks typed with method syntax
      'typescript/unbound-method': 'off'
    },
    overrides: [
      {
        files: ['examples/**', 'e2e/**', 'docs/**'],
        plugins: ['nextjs', 'jsx-a11y']
      },
      {
        // Published packages: stricter rules for how modules import each other
        files: ['packages/**', 'tools/**'],
        plugins: ['import'],
        rules: {
          // Relative imports point to the `.ts` source file, `vp pack` writes
          // the published import paths
          'import/extensions': ['error', 'ignorePackages', {js: 'never', checkTypeImports: true}],

          // `.tsx` only for files with JSX, so framework-agnostic code stays
          // recognizable
          'react/jsx-filename-extension': ['error', {allow: 'as-needed', extensions: ['.tsx']}],

          // Type-only imports and exports have to be marked as such, so that
          // bundlers can drop them without leaving side-effect imports behind
          'typescript/consistent-type-imports': 'error',
          'typescript/consistent-type-exports': 'error',
          'typescript/no-import-type-side-effects': 'error',
          'typescript/explicit-member-accessibility': 'error'
        }
      },
      {
        files: ['packages/use-intl/**'],

        // Off until the existing classes declare their member accessibility
        rules: {'typescript/explicit-member-accessibility': 'off'}
      },
      {
        files: ['packages/next-intl/**'],
        rules: {
          'no-restricted-imports': [
            'error',
            {
              paths: [
                {
                  // Because:
                  // - Avoid hardcoding the `locale` param
                  // - Consumers should use next/root-params instead
                  // - Avoid issues with `dynamicIO`
                  name: 'next/navigation.js',
                  importNames: ['useParams']
                }
              ]
            }
          ]
        }
      }
    ]
  }
});
