// @vitest-environment jsdom

import {render, screen} from '@testing-library/react';
import {expect, it} from 'vite-plus/test';
import {NextIntlClientProvider, useFormatter} from './index.ts';

function Component() {
  const format = useFormatter();
  return <>{format.number(1)}</>;
}

it('provides a helpful error message when no provider is found', () => {
  expect(() => render(<Component />)).toThrow(
    /Failed to call `useFormatter` because the context from `NextIntlClientProvider` was not found\./
  );
});

it('works with a provider', () => {
  render(
    <NextIntlClientProvider locale="en">
      <Component />
    </NextIntlClientProvider>
  );
  screen.getByText('1');
});
