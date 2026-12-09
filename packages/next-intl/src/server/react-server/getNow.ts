import type {Locale} from 'use-intl';
import getConfigNow from './getConfigNow.ts';
import getDefaultNow from './getDefaultNow.ts';

export default async function getNow(opts?: {locale?: Locale}): Promise<Date> {
  return (await getConfigNow(opts?.locale)) ?? getDefaultNow();
}
