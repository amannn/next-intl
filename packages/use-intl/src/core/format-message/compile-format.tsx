import {IntlMessageFormat} from 'intl-messageformat';
import {isValidElement} from 'react';
import IntlError from '../IntlError.js';
import IntlErrorCode from '../IntlErrorCode.js';
import type {RichTranslationValues} from '../TranslationValues.js';
import convertFormatsToIntlMessageFormat from '../convertFormatsToIntlMessageFormat.js';
import type {FormatMessage} from './types.js';

function getPlainMessage(
  candidate: string,
  values?: RichTranslationValues
): string | undefined {
  // To improve runtime performance, only compile message if:
  return (
    // 1. Values are provided
    values ||
      // 2. There are ICU escape sequences (e.g. "'{name'}"). `'#'` is only
      //    an escape in plurals, which always come with values.
      (candidate.includes("'") && /'[{}<>']/.test(candidate)) ||
      // 3. There are missing arguments or tags (dev-only error handling)
      (process.env.NODE_ENV !== 'production' && /<|{/.test(candidate))
      ? undefined // Compile
      : candidate // Don't compile
  );
}

/**
 * Compiles and formats an ICU message at runtime using intl-messageformat.
 * This is the default implementation used when messages are not precompiled.
 */
export default function formatMessage(
  /** The raw ICU message string (or precompiled message, though this implementation ignores precompilation) */
  ...[key, message, values, options]: Parameters<FormatMessage<string>>
): ReturnType<FormatMessage<string>> {
  if (Array.isArray(message)) {
    throw new IntlError(
      IntlErrorCode.INVALID_MESSAGE,
      process.env.NODE_ENV !== 'production'
        ? `Message at \`${key}\` resolved to an array, but only strings are supported. See https://next-intl.dev/docs/usage/translations#arrays-of-messages`
        : undefined
    );
  }

  if (typeof message === 'object') {
    throw new IntlError(
      IntlErrorCode.INSUFFICIENT_PATH,
      process.env.NODE_ENV !== 'production'
        ? `Message at \`${key}\` resolved to \`${typeof message}\`, but only strings are supported. Use a \`.\` to retrieve nested messages. See https://next-intl.dev/docs/usage/translations#structuring-messages`
        : undefined
    );
  }

  // Hot path that avoids creating an `IntlMessageFormat` instance
  if (typeof message === 'string') {
    const plainMessage = getPlainMessage(message, values);
    if (plainMessage) return plainMessage;
  }

  const {cache, formats, formatters, globalFormats, locale, timeZone} = options;

  // Only stringify the inputs to avoid serializing the converted formats on every call
  const cacheKey = JSON.stringify([
    message,
    locale,
    timeZone,
    globalFormats,
    formats
  ]);

  let messageFormat = cache.message[cacheKey];
  if (!messageFormat) {
    try {
      messageFormat = new IntlMessageFormat(
        message,
        locale,
        convertFormatsToIntlMessageFormat(globalFormats, formats, timeZone),
        {
          formatters: {
            ...formatters,
            getDateTimeFormat(locales, dateTimeOptions) {
              // Workaround for https://github.com/formatjs/formatjs/issues/4279
              return formatters.getDateTimeFormat(locales, {
                ...dateTimeOptions,
                timeZone: dateTimeOptions?.timeZone ?? timeZone
              });
            }
          }
        }
      );
    } catch (error) {
      throw new IntlError(
        IntlErrorCode.INVALID_MESSAGE,
        process.env.NODE_ENV !== 'production'
          ? `${(error as any).message} (${(error as any).originalMessage})`
          : undefined
      );
    }
    cache.message[cacheKey] = messageFormat;
  }

  const formattedMessage = messageFormat.format(
    // @ts-expect-error `intl-messageformat` expects a different format
    // for rich text elements since a recent minor update. This
    // needs to be evaluated in detail, possibly also in regard
    // to be able to format to parts.
    values
  );

  // Limit the function signature to return strings or React elements
  return isValidElement(formattedMessage) ||
    // Arrays of React elements
    Array.isArray(formattedMessage) ||
    typeof formattedMessage === 'string'
    ? formattedMessage
    : String(formattedMessage);
}

// `t.raw` is supported
formatMessage.raw = true;
