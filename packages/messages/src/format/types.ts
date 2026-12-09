import type formats from './index.ts';

export type BuiltInMessagesFormat = keyof typeof formats;

type CustomMessagesFormat = {
  codec: string;
  extension: `.${string}`;
};

export type MessagesFormat = BuiltInMessagesFormat | CustomMessagesFormat;
