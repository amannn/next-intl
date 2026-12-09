import type {useMessages as useMessagesType} from 'use-intl';
import {getMessagesFromConfig} from '../server/react-server/getMessages.ts';
import useConfig from './useConfig.ts';

export default function useMessages(): ReturnType<typeof useMessagesType> {
  const config = useConfig('useMessages');
  return getMessagesFromConfig(config);
}
