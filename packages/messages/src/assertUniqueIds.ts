import type {ExtractorMessage} from './types.ts';

/**
 * Only the last message with a given id would be used, so the others would get
 * lost without anyone noticing. Applies to the messages of a single file.
 */
export default function assertUniqueIds(messages: Array<ExtractorMessage>): void {
  const ids = new Set<string>();
  for (const {id} of messages) {
    if (ids.has(id)) {
      throw new Error(`The message "${id}" is defined more than once.`);
    }
    ids.add(id);
  }
}
