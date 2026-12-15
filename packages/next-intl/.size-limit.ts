import type {SizeLimitConfig} from 'size-limit';

const config: SizeLimitConfig = [
  {
    name: "import * from 'next-intl' (react-client)",
    path: 'dist/esm/production/index.react-client.js'
  },
  {
    name: "import {NextIntlClientProvider} from 'next-intl' (react-client)",
    import: '{NextIntlClientProvider}',
    path: 'dist/esm/production/index.react-client.js'
  },
  {
    name: "import * from 'next-intl' (react-server)",
    path: 'dist/esm/production/index.react-server.js'
  },
  {
    name: "import {createNavigation} from 'next-intl/navigation' (react-client)",
    path: 'dist/esm/production/navigation.react-client.js',
    import: '{createNavigation}'
  },
  {
    name: "import {createNavigation} from 'next-intl/navigation' (react-server)",
    path: 'dist/esm/production/navigation.react-server.js',
    import: '{createNavigation}'
  },
  {
    name: "import * from 'next-intl/server' (react-client)",
    path: 'dist/esm/production/server.react-client.js'
  },
  {
    name: "import * from 'next-intl/server' (react-server)",
    path: 'dist/esm/production/server.react-server.js'
  },
  {
    name: "import * from 'next-intl/middleware'",
    path: 'dist/esm/production/middleware.js'
  },
  {
    name: "import * from 'next-intl/routing'",
    path: 'dist/esm/production/routing.js'
  }
];

module.exports = config;
