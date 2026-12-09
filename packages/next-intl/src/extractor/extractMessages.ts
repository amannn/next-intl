import {extractMessages as extractAll} from '@eloqnt/extractor/_internal';
import prefixUserError from '../plugin/prefixUserError.ts';
import {warn} from '../plugin/utils.ts';
import normalizeExtractorConfig from './normalizeExtractorConfig.ts';
import type {ExtractorConfigInput} from './types.ts';
import {getDefaultProjectRoot, hasLocalesToExtract} from './utils.ts';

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
