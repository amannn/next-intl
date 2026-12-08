import type {SizeLimitConfig} from 'size-limit';

const config: SizeLimitConfig = [
  {
    name: "import format from '@eloqnt/icu-minify/format' (production)",
    import: 'format',
    path: 'dist/esm/production/format.js',
    limit: '0.66 kB'
  },
  {
    name: "import compile from '@eloqnt/icu-minify/compile' (production)",
    import: 'compile',
    path: 'dist/esm/production/compile.js',
    limit: '7.3 kB'
  }
];

module.exports = config;
