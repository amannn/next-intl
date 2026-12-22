// @vitest-environment jsdom

import {render, screen} from '@testing-library/react';
import {it} from 'vite-plus/test';
import IntlProvider from './IntlProvider.tsx';
import useLocale from './useLocale.ts';

it('returns the current locale', () => {
  function Component() {
    return <>{useLocale()}</>;
  }

  render(
    <IntlProvider locale="en">
      <Component />
    </IntlProvider>
  );

  screen.getByText('en');
});
