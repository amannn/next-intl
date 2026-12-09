import useIntlContext from './useIntlContext.ts';

export default function useTimeZone() {
  return useIntlContext().timeZone;
}
