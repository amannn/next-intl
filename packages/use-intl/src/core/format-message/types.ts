import type {ReactNode} from 'react';
import type Formats from '../Formats.ts';
import type {Formatters, IntlCache} from '../formatters.ts';
import type TimeZone from '../TimeZone.ts';
import type {RichTranslationValues} from '../TranslationValues.ts';

type FormatMessageOptions = {
  cache: IntlCache;
  formatters: Formatters;
  globalFormats?: Formats;
  formats?: Formats;
  locale: string;
  timeZone?: TimeZone;
};

export type FormatMessage<Message> = (
  key: string,
  message: Message,
  values: RichTranslationValues | undefined,
  options: FormatMessageOptions
) => ReactNode;
