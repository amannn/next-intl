// @vitest-environment jsdom

import {render, screen} from '@testing-library/react';
import {parseISO} from 'date-fns';
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test';
import type {Locale} from '../core.ts';
import IntlProvider from './IntlProvider.tsx';
import useFormatter from './useFormatter.ts';
import useNow from './useNow.ts';
import useTranslations from './useTranslations.ts';

describe('performance', () => {
  beforeEach(() => {
    vi.spyOn(Intl, 'DateTimeFormat');
  });

  function Component() {
    const t = useTranslations();
    const format = useFormatter();
    const now = useNow();

    return (
      <>
        <p>{t('message', {date: now})}</p>
        <p>{format.dateTime(parseISO('2020-11-20T10:36:01.516Z'))}</p>
      </>
    );
  }

  function App({locale}: {locale: Locale}) {
    return (
      <IntlProvider locale={locale} messages={{message: '{date, date}'}} timeZone="Europe/Berlin">
        <Component />
      </IntlProvider>
    );
  }

  it('caches `Intl` constructors across `useTranslations` and `useFormatter`', () => {
    render(<App locale="en" />);
    screen.getByText('11/20/2020');
    expect(Intl.DateTimeFormat).toHaveBeenCalledTimes(1);
  });

  it('releases the cache from memory when the locale changes', () => {
    const {rerender} = render(<App locale="en" />);
    rerender(<App locale="de" />);
    rerender(<App locale="en" />);
    expect(Intl.DateTimeFormat).toHaveBeenCalledTimes(3);
  });
});
