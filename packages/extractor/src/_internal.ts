export {
  aggregateMessage,
  fillUnownedFields,
  getLocaleMessages,
  groupSourceMessagesById,
  isExtractorOwnedKey
} from './catalog/mergeMessages.ts';
export {default as extractMessages} from './extractMessages.ts';
export {default as MessageExtractor} from './extractor/MessageExtractor.ts';
export {default as SourceFileFilter} from './source/SourceFileFilter.ts';
export {default as SourceFileScanner} from './source/SourceFileScanner.ts';
export type {ExtractorConfig, SourceExtractedMessage} from './types.ts';
export {describeParseFailures, getSrcPaths} from './utils.ts';
