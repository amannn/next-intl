// @vitest-environment jsdom

import {render, screen} from '@testing-library/react';
import {expect, it} from 'vite-plus/test';
import IntlProvider from './IntlProvider.tsx';
import useTimeZone from './useTimeZone.ts';

it('returns the time zone when it is configured', () => {
  function Component() {
    return <>{useTimeZone()}</>;
  }

  render(
    <IntlProvider locale="de" timeZone="Europe/Berlin">
      <Component />
    </IntlProvider>
  );

  screen.getByText('Europe/Berlin');
});

it('returns undefined when no time zone is configured', () => {
  function Component() {
    return <>{useTimeZone()}</>;
  }

  const {container} = render(
    <IntlProvider locale="de">
      <Component />
    </IntlProvider>
  );

  expect(container.textContent).toBe('');
});
