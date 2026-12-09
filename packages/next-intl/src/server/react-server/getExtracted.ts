import {cache} from 'react';
import type {Locale} from 'use-intl/core';
import getConfig from './getConfig.tsx';
import getServerExtractor from './getServerExtractor.tsx';

type Return = ReturnType<typeof getServerExtractor>;

// Call signature 1: `getExtracted(namespace)`
function getExtractedImpl(namespace?: string): Promise<Return>;
// Call signature 2: `getExtracted({locale, namespace})`
function getExtractedImpl(opts?: {
  locale: Locale;
  namespace?: string;
}): Promise<Return>;
// Implementation
async function getExtractedImpl(
  namespaceOrOpts?: string | {locale: Locale; namespace?: string}
) {
  let namespace: string | undefined;
  let locale: Locale | undefined;

  if (typeof namespaceOrOpts === 'string') {
    namespace = namespaceOrOpts;
  } else if (namespaceOrOpts) {
    locale = namespaceOrOpts.locale;
    namespace = namespaceOrOpts.namespace;
  }

  const config = await getConfig(locale);
  return getServerExtractor(config, namespace);
}

const getExtracted = cache(getExtractedImpl);
export default getExtracted;
