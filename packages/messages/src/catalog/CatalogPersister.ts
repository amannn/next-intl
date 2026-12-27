import {randomUUID} from 'crypto';
import fs from 'fs/promises';
import fsPath from 'path';
import type ExtractorCodec from '../format/ExtractorCodec.ts';
import type {ExtractorMessage, Locale} from '../types.ts';
import {warnAboutMissingReferences} from '../utils.ts';

type WriteContext = {
  locale: Locale;
  sourceMessagesById: Map<string, ExtractorMessage>;
};

type WriteResult =
  | {status: 'written'; fileTime: number}
  | {status: 'unchanged' | 'conflict' | 'failed'};

export default class CatalogPersister {
  private getFilePath: (locale: Locale) => string;
  private codec: ExtractorCodec;
  private sourceLocale: Locale;
  private warn: (message: string) => void;

  public constructor(params: {
    getFilePath(locale: Locale): string;
    codec: ExtractorCodec;
    sourceLocale: Locale;
    warn?(message: string): void;
  }) {
    this.getFilePath = params.getFilePath;
    this.codec = params.codec;
    this.sourceLocale = params.sourceLocale;
    this.warn = params.warn ?? console.warn;
  }

  private getDisplayPath(locale: Locale): string {
    return fsPath.relative(process.cwd(), this.getFilePath(locale));
  }

  public async read(locale: Locale): Promise<Array<ExtractorMessage>> {
    const filePath = this.getFilePath(locale);
    let content: string;
    try {
      content = await fs.readFile(filePath, 'utf8');
    } catch (error) {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
        return [];
      }
      throw new Error(`Error while reading ${this.getDisplayPath(locale)}:\n> ${String(error)}`, {
        cause: error
      });
    }
    try {
      const messages = this.codec.decode(content, {
        locale,
        sourceLocale: this.sourceLocale
      });
      assertNoArrayMessages(messages);
      return messages;
    } catch (error) {
      throw new Error(`Error while decoding ${this.getDisplayPath(locale)}:\n> ${String(error)}`, {
        cause: error
      });
    }
  }

  public async write(messages: Array<ExtractorMessage>, context: WriteContext): Promise<boolean> {
    const result = await this.replaceFile(messages, context);
    return result.status === 'written';
  }

  /** Doesn't write if the file has another modification time by now (`conflict`). */
  public writeIfUnmodified(
    messages: Array<ExtractorMessage>,
    context: WriteContext,
    expectedFileTime: number | undefined
  ): Promise<WriteResult> {
    return this.replaceFile(messages, context, {expectedFileTime});
  }

  private async replaceFile(
    messages: Array<ExtractorMessage>,
    context: WriteContext,
    opts?: {expectedFileTime: number | undefined}
  ): Promise<WriteResult> {
    const filePath = this.getFilePath(context.locale);
    warnAboutMissingReferences(messages, this.warn);
    const content = this.codec.encode(messages, context);

    // Skip unchanged catalogs to avoid needless file system writes, which
    // would otherwise trigger watchers and bundler recompilation
    const currentContent = await fs.readFile(filePath, 'utf8').catch(() => undefined);
    if (currentContent === content) return {status: 'unchanged'};

    // Write to a temporary file first and move it into place, so that
    // concurrent readers (e.g. a build compiling catalogs) never observe a
    // truncated file. Not ending with the catalog extension, so that the
    // temporary file isn't mistaken for a locale.
    const tempPath = `${filePath}.${process.pid}.${randomUUID()}.tmp`;
    try {
      const outputDir = fsPath.dirname(filePath);
      await fs.mkdir(outputDir, {recursive: true});
      await fs.writeFile(tempPath, content);
      // Kept by the rename. Reading it afterwards could pick up a later edit.
      const {mtimeMs: fileTime} = await fs.stat(tempPath);

      // As late as possible, since an edit after this check is overwritten
      if (opts) {
        const currentFileTime = await this.getLastModified(context.locale);
        if (currentFileTime !== opts.expectedFileTime) {
          await fs.rm(tempPath, {force: true});
          return {status: 'conflict'};
        }
      }

      await fs.rename(tempPath, filePath);
      return {status: 'written', fileTime};
    } catch (error) {
      await fs.rm(tempPath, {force: true}).catch(() => {});
      console.error(`❌ Failed to write catalog: ${String(error)}`);
      return {status: 'failed'};
    }
  }

  /** Includes fractions of a millisecond, since edits can be that close together. */
  public async getLastModified(locale: Locale): Promise<number | undefined> {
    const filePath = this.getFilePath(locale);
    try {
      const stats = await fs.stat(filePath);
      return stats.mtimeMs;
    } catch {
      return undefined;
    }
  }
}

// The codecs read arrays fine (numeric path segments), but the runtime only
// supports strings — enforced here where the runtime's rules apply.
function assertNoArrayMessages(messages: Array<ExtractorMessage>): void {
  for (const message of messages) {
    const segments = message.segments;
    if (!Array.isArray(segments)) continue;
    const firstIndex = segments.findIndex((segment) => typeof segment === 'number');
    if (firstIndex === -1) continue;
    const arrayPath = segments.slice(0, firstIndex).join('.');
    throw new Error(
      `Message at \`${arrayPath}\` resolved to an array, but only strings are supported. See https://next-intl.dev/docs/usage/translations#arrays-of-messages`
    );
  }
}
