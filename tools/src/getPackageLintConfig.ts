import type {OxlintConfig} from 'vite-plus/lint';
import getLintConfig from './getLintConfig.ts';

/**
 * `vp lint` config for a published package: the base config plus stricter
 * rules for how modules import each other.
 */
export default function getPackageLintConfig({
  rules,
  ...rest
}: OxlintConfig = {}): OxlintConfig {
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
