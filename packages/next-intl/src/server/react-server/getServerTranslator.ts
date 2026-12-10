import {cache} from 'react';
import {createTranslator, type Messages, type NamespaceKeys, type NestedKeyOf} from 'use-intl/core';

function getServerTranslatorImpl<
  NestedKey extends NamespaceKeys<Messages, NestedKeyOf<Messages>> = never
>(
  config: Parameters<typeof createTranslator>[0],
  namespace?: NestedKey
): ReturnType<typeof createTranslator<Messages, NestedKey>> {
  return createTranslator({
    ...config,
    namespace
  });
}

export default cache(getServerTranslatorImpl);
