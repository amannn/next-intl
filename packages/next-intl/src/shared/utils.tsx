import type {LinkProps} from 'next/link.js';
import type {
  LocalePrefixConfigVerbose,
  LocalePrefixMode,
  Locales,
  Pathnames
} from '../routing/types.tsx';

type Href = LinkProps['href'];

function isRelativeHref(href: Href) {
  const pathname = typeof href === 'object' ? href.pathname : href;
  return pathname != null && !pathname.startsWith('/');
}

function isLocalHref(href: Href) {
  if (typeof href === 'object') {
    return href.host == null && href.hostname == null;
  } else {
    const hasProtocol = /^[a-z]+:/i.test(href);
    return !hasProtocol;
  }
}

export function isLocalizableHref(href: Href) {
  return isLocalHref(href) && !isRelativeHref(href);
}

export function unprefixPathname(pathname: string, prefix: string) {
  return pathname.replace(new RegExp(`^${prefix}`), '') || '/';
}

export function prefixPathname(prefix: string, pathname: string) {
  let localizedHref = prefix;

  // Avoid trailing slashes
  if (/^\/(\?.*)?$/.test(pathname)) {
    pathname = pathname.slice(1);
  }

  localizedHref += pathname;

  return localizedHref;
}

export function hasPathnamePrefixed(
  prefix: string | undefined,
  pathname: string
) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function hasTrailingSlash() {
  try {
    // Provided via `env` setting in `next.config.js` via the plugin
    return process.env._next_intl_trailing_slash === 'true';
  } catch {
    return false;
  }
}

export function getLocalizedTemplate<AppLocales extends Locales>(
  pathnameConfig: Pathnames<AppLocales>[keyof Pathnames<AppLocales>],
  locale: AppLocales[number],
  internalTemplate: string
) {
  return typeof pathnameConfig === 'string'
    ? pathnameConfig
    : pathnameConfig[locale] || internalTemplate;
}

export function normalizeTrailingSlash(pathname: string) {
  const trailingSlash = hasTrailingSlash();

  const hashIndex = pathname.indexOf('#');
  const path = hashIndex === -1 ? pathname : pathname.slice(0, hashIndex);
  const hash = hashIndex === -1 ? '' : pathname.slice(hashIndex + 1);

  let normalizedPath = path;
  if (normalizedPath !== '/') {
    const pathnameEndsWithSlash = normalizedPath.endsWith('/');
    if (trailingSlash && !pathnameEndsWithSlash) {
      normalizedPath += '/';
    } else if (!trailingSlash && pathnameEndsWithSlash) {
      normalizedPath = normalizedPath.slice(0, -1);
    }
  }

  if (hash) {
    normalizedPath += '#' + hash;
  }

  return normalizedPath;
}

export function matchesPathname(
  /** E.g. `/users/[userId]-[userName]` */
  template: string,
  /** E.g. `/users/23-jane` */
  pathname: string
) {
  const normalizedTemplate = normalizeTrailingSlash(template);
  const normalizedPathname = normalizeTrailingSlash(pathname);

  return matchTemplate(normalizedTemplate, normalizedPathname) !== undefined;
}

export function getLocalePrefix<
  AppLocales extends Locales,
  AppLocalePrefixMode extends LocalePrefixMode
>(
  locale: AppLocales[number],
  localePrefix: LocalePrefixConfigVerbose<AppLocales, AppLocalePrefixMode>
) {
  return (
    (localePrefix.mode !== 'never' && localePrefix.prefixes?.[locale]) ||
    // We return a prefix even if `mode: 'never'`. It's up to the consumer
    // to decide to use it or not.
    getLocaleAsPrefix(locale)
  );
}

export function getLocaleAsPrefix(locale: string) {
  return '/' + locale;
}

type CompiledTemplate = {
  regex: RegExp;
  /**
   * One entry per capture group of `regex`: the literals around the params of
   * a segment that is captured whole, or `undefined` for a single param.
   */
  groups: Array<Array<string> | undefined>;
};

// Templates come from the `pathnames` config, therefore the cache is bounded
const compiledTemplateCache = new Map<string, CompiledTemplate>();

function compileTemplate(template: string): CompiledTemplate {
  const cached = compiledTemplateCache.get(template);
  if (cached) return cached;

  // A segment with several params (e.g. `[userId]-[userName]`) is captured
  // whole and split afterwards: overlapping `([^/]+)` groups would backtrack
  // polynomially on a request path that fails to match.
  const groups: CompiledTemplate['groups'] = [];
  const regexPattern = template
    .split('/')
    .map((segment) => {
      const params = segment.match(/\[[^\]]+\]/g) ?? [];
      if (params.length > 1 && !segment.includes('[...')) {
        groups.push(segment.split(/\[[^\]]+\]/));
        // Becomes a single `([^/]+)` below
        return '[segment]';
      }
      params.forEach(() => groups.push(undefined));
      // Match the text outside of params literally: params (`[slug]`,
      // `[...slug]`, `[[...slug]]`) are kept, every other character with a
      // special meaning in a regex gets a backslash (`/rss.xml` → `/rss\.xml`)
      return segment.replace(/\[[^\]]+\]\]?|[.*+?^${}()|\\]/g, (match) =>
        match[1] ? match : '\\' + match
      );
    })
    .join('/')
    // Replace optional catchall ('[[...slug]]')
    .replace(/\/\[\[(\.\.\.[^\]]+)\]\]/g, '(?:/(.*))?') // With leading slash
    .replace(/\[\[(\.\.\.[^\]]+)\]\]/g, '(?:/(.*))?') // Without leading slash
    // Replace catchall ('[...slug]')
    .replace(/\[(\.\.\.[^\]]+)\]/g, '(.+)')
    // Replace regular parameter ('[slug]')
    .replace(/\[([^\]]+)\]/g, '([^/]+)');

  const compiled = {regex: new RegExp(`^${regexPattern}$`), groups};
  compiledTemplateCache.set(template, compiled);
  return compiled;
}

/**
 * Returns the values of the template's params in order of appearance, or
 * `undefined` if the pathname doesn't match.
 */
export function matchTemplate(template: string, pathname: string) {
  const {groups, regex} = compileTemplate(template);
  const match = regex.exec(pathname);
  if (!match) return undefined;

  const values: Array<string | undefined> = [];
  for (let i = 0; i < groups.length; i++) {
    const literals = groups[i];
    const value = match[i + 1];
    if (!literals) {
      values.push(value);
      continue;
    }
    const segmentValues = value && splitSegment(value, literals);
    if (!segmentValues) return undefined;
    values.push(...segmentValues);
  }
  return values;
}

// Gives the same values as the greedy regex: each literal is searched from the
// right, at its latest position that leaves every param non-empty.
function splitSegment(segment: string, literals: Array<string>) {
  const first = literals[0];
  const last = literals[literals.length - 1];
  if (!segment.startsWith(first) || !segment.endsWith(last)) return undefined;

  const values: Array<string> = [];
  let end = segment.length - last.length;
  for (let i = literals.length - 2; i > 0; i--) {
    const literal = literals[i];
    // Leave at least one character for the param after the literal …
    const start = segment.lastIndexOf(literal, end - literal.length - 1);
    // … and at least one for the param before it
    if (start <= first.length) return undefined;
    values.unshift(segment.slice(start + literal.length, end));
    end = start;
  }
  values.unshift(segment.slice(first.length, end));
  return values;
}

function isOptionalCatchAllSegment(pathname: string) {
  return pathname.includes('[[...');
}

function isCatchAllSegment(pathname: string) {
  return pathname.includes('[...');
}

function isDynamicSegment(pathname: string) {
  return pathname.includes('[');
}

function comparePathnamePairs(a: string, b: string): number {
  const pathA = a.split('/');
  const pathB = b.split('/');

  const maxLength = Math.max(pathA.length, pathB.length);
  for (let i = 0; i < maxLength; i++) {
    const segmentA = pathA[i];
    const segmentB = pathB[i];

    // If one of the paths ends, prioritize the shorter path
    if (!segmentA && segmentB) return -1;
    if (segmentA && !segmentB) return 1;

    if (!segmentA && !segmentB) continue;

    // Prioritize static segments over dynamic segments
    if (!isDynamicSegment(segmentA) && isDynamicSegment(segmentB)) return -1;
    if (isDynamicSegment(segmentA) && !isDynamicSegment(segmentB)) return 1;

    // Prioritize non-catch-all segments over catch-all segments
    if (!isCatchAllSegment(segmentA) && isCatchAllSegment(segmentB)) return -1;
    if (isCatchAllSegment(segmentA) && !isCatchAllSegment(segmentB)) return 1;

    // Prioritize non-optional catch-all segments over optional catch-all segments
    if (
      !isOptionalCatchAllSegment(segmentA) &&
      isOptionalCatchAllSegment(segmentB)
    ) {
      return -1;
    }
    if (
      isOptionalCatchAllSegment(segmentA) &&
      !isOptionalCatchAllSegment(segmentB)
    ) {
      return 1;
    }

    if (segmentA === segmentB) continue;
  }

  // Both pathnames are completely static
  return 0;
}

const sortedPathnamesCache = new WeakMap<object, Array<string>>();

export function getSortedPathnames(pathnames: Record<string, unknown>) {
  let sorted = sortedPathnamesCache.get(pathnames);
  if (!sorted) {
    sorted = Object.keys(pathnames).sort(comparePathnamePairs);
    sortedPathnamesCache.set(pathnames, sorted);
  }
  return sorted;
}

export function isPromise<Value>(
  value: Value | Promise<Value>
): value is Promise<Value> {
  // https://github.com/amannn/next-intl/issues/1711
  return typeof (value as any).then === 'function';
}
