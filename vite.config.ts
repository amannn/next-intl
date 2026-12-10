import {getLintConfig} from 'tools';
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
  lint: getLintConfig({
    plugins: ['nextjs', 'jsx-a11y'],
    ignorePatterns: ['packages/**']
  })
});
