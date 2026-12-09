import type {OxlintConfig} from 'vite-plus/lint';
import getLintConfig from './getLintConfig.ts';

/**
 * `vp lint` config for a published package: the base config plus stricter
 * rules for how modules import each other.
 */
export default function getPackageLintConfig({
  plugins = [],
  rules,
  ...rest
}: OxlintConfig = {}): OxlintConfig {
  return getLintConfig({
    plugins: ['import', ...plugins],
    rules: {
      // Relative imports point to the `.ts` source file, `vp pack` writes the
      // published import paths
      'import/extensions': [
        'error',
        'ignorePackages',
        {js: 'never', checkTypeImports: true}
      ],
      // `.tsx` only for files with JSX, so framework-agnostic code stays
      // recognizable
      'react/jsx-filename-extension': [
        'error',
        {allow: 'as-needed', extensions: ['.tsx']}
      ],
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
