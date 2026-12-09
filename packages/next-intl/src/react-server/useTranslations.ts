import type {useTranslations as useTranslationsType} from 'use-intl';
import getServerTranslator from '../server/react-server/getServerTranslator.ts';
import useConfig from './useConfig.ts';

export default function useTranslations(
  ...[namespace]: Parameters<typeof useTranslationsType>
): ReturnType<typeof useTranslationsType> {
  const config = useConfig('useTranslations');
  return getServerTranslator(config, namespace);
}
