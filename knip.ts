import type {KnipConfig} from 'knip';

// `next/jest` can't load these configs from the repository root
const jestFromRoot = {
  ignoreDependencies: ['jest-environment-jsdom'],
  jest: {config: [], entry: ['jest.config.js', 'src/**/*.spec.tsx']}
};

export default {
  treatConfigHintsAsErrors: true,

  // Used by `vp pack` through its `publint` and `attw` options
  ignoreDependencies: ['@arethetypeswrong/core', 'publint'],

  // The plugin lets Turbopack pick from `./(src/)i18n/request`, knip expects both.
  // Remove once https://github.com/webpro-nl/knip/pull/2624 is released.
  ignoreUnresolved: ['./i18n/request'],

  compilers: {
    // Imports of an MDX page, without the ones in code blocks
    mdx: (text: string) =>
      [...text.replaceAll(/^```[\s\S]*?^```/gm, '').matchAll(/^import\s.*$/gm)].join('\n')
  },

  workspaces: {
    docs: {
      entry: [
        'next-sitemap.config.js',
        'src/app/robots.tsx',
        'src/pages/**/*.{js,mdx,ts,tsx}',
        'src/theme.config.tsx'
      ]
    },

    'examples/*': {
      // Type augmentation
      entry: ['global.ts', 'src/vite-env.ts']
    },

    'examples/example-app-router': {
      // Type augmentation and the config of the `eloqnt` CLI
      entry: ['global.ts', '.eloqnt/config.ts'],
      ...jestFromRoot
    },

    'examples/example-app-router-extracted': {
      // Shows how to run the extraction manually
      entry: ['extractMessages.ts']
    },

    'examples/example-app-router-playground': {
      // Type tests and MDX pages imported by locale
      entry: ['global.ts', 'src/components/*Type*Test*.{ts,tsx}', 'src/app/**/*.mdx'],
      ignoreIssues: {'src/components/AsyncComponent*.tsx': ['exports']},
      ...jestFromRoot
    },

    'packages/*': {
      // Types for `moduleResolution: 'node'` and test fixtures
      ignore: ['{,*/}*.d.ts', 'tests/fixture/**']
    },

    'packages/next-intl': {
      // Codecs loaded by path in tests
      entry: ['src/**/fixtures/*.ts'],
      ignore: ['{,*/}*.d.ts']
    }
  }
} satisfies KnipConfig;
