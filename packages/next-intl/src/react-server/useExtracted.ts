import getServerExtractor from '../server/react-server/getServerExtractor.ts';
import useConfig from './useConfig.ts';

export default function useExtracted(
  namespace?: string
): ReturnType<typeof getServerExtractor> {
  const config = useConfig('useExtracted');
  return getServerExtractor(config, namespace);
}
