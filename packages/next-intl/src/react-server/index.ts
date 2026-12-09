/**
 * This is the main entry file when 'react-server' environments
 * (i.e. RSC) import from 'next-intl'. Currently we export everything
 * from `use-intl` core, but React-APIs are stubbed out.
 *
 * Make sure this mirrors the API from '../react-client'.
 */

// Replaced exports from the `react` package
export {default as useLocale} from './useLocale.ts';
export {default as useTranslations} from './useTranslations.ts';
export {default as useFormatter} from './useFormatter.ts';
export {default as useNow} from './useNow.ts';
export {default as useTimeZone} from './useTimeZone.ts';
export {default as useMessages} from './useMessages.ts';
export {default as NextIntlClientProvider} from './NextIntlClientProviderServer.tsx';
export {default as useExtracted} from './useExtracted.ts';

// Everything from `core`
export * from 'use-intl/core';
