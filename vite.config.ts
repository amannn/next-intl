import {getLintConfig} from 'tools';
import {defineConfig} from 'vite-plus';

export default defineConfig({
  // For the examples, e2e apps and docs. Packages have their own config.
  lint: getLintConfig({
    plugins: ['nextjs', 'jsx-a11y'],
    ignorePatterns: ['packages/**']
  })
});
