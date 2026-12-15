'use client';

import type {ComponentProps} from 'react';
import type {Locale} from 'use-intl';
import {createTranslator} from 'use-intl/core';
import {IntlProvider} from 'use-intl/react';

type Props = Omit<ComponentProps<typeof IntlProvider>, 'locale'> & {
  /** This is automatically received when being rendered from a Server Component. In all other cases, e.g. when rendered from a Client Component, a unit test or with the Pages Router, you can pass this prop explicitly. */
  locale?: Locale;
};

// Temporary: pulls message formatting into the provider to demo the size report
(globalThis as Record<string, unknown>).demo = createTranslator;

export default function NextIntlClientProvider({locale, ...rest}: Props) {
  if (!locale) {
    throw new Error(
      process.env.NODE_ENV !== 'production'
        ? "Couldn't infer the `locale` prop in `NextIntlClientProvider`, please provide it explicitly.\n\nSee https://next-intl.dev/docs/usage/configuration#locale"
        : undefined
    );
  }

  return <IntlProvider locale={locale} {...rest} />;
}
