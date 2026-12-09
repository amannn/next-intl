import {extractMessages as extractAll} from '@eloqnt/extractor/_internal';
import prefixUserError from '../plugin/prefixUserError.tsx';
import {warn} from '../plugin/utils.tsx';
import normalizeExtractorConfig from './normalizeExtractorConfig.tsx';
import type {ExtractorConfigInput} from './types.tsx';
import {getDefaultProjectRoot, hasLocalesToExtract} from './utils.tsx';

export default async function extractMessages(params: ExtractorConfigInput) {
  const config = normalizeExtractorConfig(params);

  if (!hasLocalesToExtract(config)) {
    warn('`messages.locales` is empty, so no messages were updated.');
    return;
  }

  try {
    await extractAll(config, {projectRoot: getDefaultProjectRoot(), warn});
  } catch (error) {
    throw prefixUserError(error);
  }
}
