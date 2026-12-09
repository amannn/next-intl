import type {Locale} from '../core.ts';
import useIntlContext from './useIntlContext.ts';

export default function useLocale(): Locale {
  return useIntlContext().locale;
}
