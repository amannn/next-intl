import {useMemo} from 'react';
import type AbstractIntlMessages from '../core/AbstractIntlMessages.ts';
import type {NestedKeyOf} from '../core/MessageKeys.ts';
import createBaseTranslator from '../core/createBaseTranslator.ts';
import resolveNamespace from '../core/resolveNamespace.ts';
import {IntlError, IntlErrorCode} from '../core.ts';
import useIntlContext from './useIntlContext.ts';

let hasWarnedForMissingTimezone = false;
const isServer = typeof window === 'undefined';

export default function useTranslationsImpl<
  Messages extends AbstractIntlMessages,
  NestedKey extends NestedKeyOf<Messages>
>(
  allMessagesPrefixed: Messages,
  namespacePrefixed: NestedKey,
  namespacePrefix: string
) {
  const {
    cache,
    formats: globalFormats,
    formatters,
    getMessageFallback,
    locale,
    onError,
    timeZone
  } = useIntlContext();

  // The `namespacePrefix` is part of the type system.
  // See the comment in the hook invocation.
  const allMessages = allMessagesPrefixed[namespacePrefix] as Messages;
  const namespace = resolveNamespace(
    namespacePrefixed,
    namespacePrefix
  ) as NestedKey;

  if (!timeZone && !hasWarnedForMissingTimezone && isServer) {
    // oxlint-disable-next-line react/globals
    hasWarnedForMissingTimezone = true;
    onError(
      new IntlError(
        IntlErrorCode.ENVIRONMENT_FALLBACK,
        process.env.NODE_ENV !== 'production'
          ? `There is no \`timeZone\` configured, this can lead to markup mismatches caused by environment differences. Consider adding a global default: https://next-intl.dev/docs/usage/configuration#time-zone`
          : undefined
      )
    );
  }

  const translate = useMemo(
    () =>
      createBaseTranslator({
        cache,
        formatters,
        getMessageFallback,
        messages: allMessages,
        namespace,
        onError,
        formats: globalFormats,
        locale,
        timeZone
      }),
    [
      cache,
      formatters,
      getMessageFallback,
      allMessages,
      namespace,
      onError,
      globalFormats,
      locale,
      timeZone
    ]
  );

  return translate;
}
