import type {ReactNode} from 'react';
import type Formats from '../Formats.tsx';
import type TimeZone from '../TimeZone.tsx';
import type {RichTranslationValues} from '../TranslationValues.tsx';
import type {Formatters, IntlCache} from '../formatters.tsx';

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
