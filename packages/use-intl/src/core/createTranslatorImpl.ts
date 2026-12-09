import type AbstractIntlMessages from './AbstractIntlMessages.ts';
import type {InitializedIntlConfig} from './IntlConfig.ts';
import type {NestedKeyOf} from './MessageKeys.ts';
import createBaseTranslator from './createBaseTranslator.ts';
import type {Formatters, IntlCache} from './formatters.ts';
import resolveNamespace from './resolveNamespace.ts';

export type CreateTranslatorImplProps<Messages> = Omit<
  InitializedIntlConfig,
  'messages'
> & {
  namespace: string;
  messages: Messages;
  formatters: Formatters;
  cache: IntlCache;
};

export default function createTranslatorImpl<
  Messages extends AbstractIntlMessages,
  NestedKey extends NestedKeyOf<Messages>
>(
  {messages, namespace, ...rest}: CreateTranslatorImplProps<Messages>,
  namespacePrefix: string
) {
  // The `namespacePrefix` is part of the type system.
  // See the comment in the function invocation.
  messages = messages[namespacePrefix] as Messages;
  namespace = resolveNamespace(namespace, namespacePrefix) as NestedKey;

  return createBaseTranslator<Messages, NestedKey>({
    ...rest,
    messages,
    namespace
  });
}
