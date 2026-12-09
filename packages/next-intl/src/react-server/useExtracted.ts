import getServerExtractor from '../server/react-server/getServerExtractor.tsx';
import useConfig from './useConfig.tsx';

export default function useExtracted(
  namespace?: string
): ReturnType<typeof getServerExtractor> {
  const config = useConfig('useExtracted');
  return getServerExtractor(config, namespace);
}
