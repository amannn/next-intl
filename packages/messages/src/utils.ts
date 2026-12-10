import type {ExtractorMessage} from './types.ts';

export function warnAboutMissingReferences(
  messages: Array<ExtractorMessage>,
  warn: (message: string) => void
): void {
  const warnedIds = new Set<string>();
  for (const message of messages) {
    if (message.references.at(0) == null && !warnedIds.has(message.id)) {
      warnedIds.add(message.id);
      warn(`Missing file reference for extracted message: ${message.id}`);
    }
  }
}
