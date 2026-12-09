import type DateTimeFormatOptions from './DateTimeFormatOptions.ts';
import type NumberFormatOptions from './NumberFormatOptions.ts';

type Formats = {
  dateTime?: Record<string, DateTimeFormatOptions>;
  displayName?: Record<string, Intl.DisplayNamesOptions>;
  list?: Record<string, Intl.ListFormatOptions>;
  number?: Record<string, NumberFormatOptions>;
};

export default Formats;
