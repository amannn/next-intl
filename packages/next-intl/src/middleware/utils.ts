import type {Locale} from 'use-intl';
import type {
  DomainConfig,
  DomainsConfig,
  LocalePrefixConfigVerbose,
  LocalePrefixMode,
  Locales,
  Pathnames
} from '../routing/types.ts';
import {
  getLocalePrefix,
  getLocalizedTemplate,
  getSortedPathnames,
  matchesPathname,
  matchTemplate,
  normalizeTrailingSlash,
  prefixPathname
} from '../shared/utils.ts';

export function getFirstPathnameSegment(pathname: string) {
  return pathname.split('/')[1];
}

export function getInternalTemplate<
  AppLocales extends Locales,
  AppPathnames extends Pathnames<AppLocales>
>(
  pathnames: AppPathnames,
  pathname: string,
  locale: AppLocales[number]
): [AppLocales[number] | undefined, keyof AppPathnames | undefined] {
  const sortedPathnames = getSortedPathnames(pathnames);

  // Try to find a localized pathname that matches
  for (const internalPathname of sortedPathnames) {
    const localizedPathnamesOrPathname = pathnames[internalPathname];
    if (typeof localizedPathnamesOrPathname === 'string') {
      const localizedPathname = localizedPathnamesOrPathname;
      if (matchesPathname(localizedPathname, pathname)) {
        return [undefined, internalPathname];
      }
    } else {
      // Prefer the entry with the current locale in case multiple
      // localized pathnames match the current pathname
      const sortedEntries = Object.entries(localizedPathnamesOrPathname);
      const curLocaleIndex = sortedEntries.findIndex(([entryLocale]) => entryLocale === locale);
      if (curLocaleIndex > 0) {
        sortedEntries.unshift(sortedEntries.splice(curLocaleIndex, 1)[0]);
      }

      for (const [entryLocale] of sortedEntries) {
        const localizedTemplate = getLocalizedTemplate(
          pathnames[internalPathname],
          entryLocale,
          internalPathname
        );
        if (matchesPathname(localizedTemplate, pathname)) {
          return [entryLocale, internalPathname];
        }
      }
    }
  }

  // Try to find an internal pathname that matches (this can be the case
  // if all localized pathnames are different from the internal pathnames)
  for (const internalPathname of sortedPathnames) {
    if (matchesPathname(internalPathname, pathname)) {
      return [undefined, internalPathname];
    }
  }

  // No match
  return [undefined, undefined];
}

export function formatTemplatePathname(
  sourcePathname: string,
  sourceTemplate: string,
  targetTemplate: string,
  prefix?: string
) {
  const params = getRouteParams(sourceTemplate, sourcePathname);
  let targetPathname = '';
  if (prefix) {
    targetPathname = `/${prefix}`;
  }

  targetPathname += formatPathnameTemplate(targetTemplate, params);

  // A pathname with an optional catchall like `/categories/[[...slug]]`
  // should be normalized to `/categories` if the catchall is not present
  // and no trailing slash is configured
  targetPathname = normalizeTrailingSlash(targetPathname);

  return targetPathname;
}

/**
 * Removes potential prefixes from the pathname.
 */
export function getNormalizedPathname<
  AppLocales extends Locales,
  AppLocalePrefixMode extends LocalePrefixMode
>(
  pathname: string,
  locales: AppLocales,
  localePrefix: LocalePrefixConfigVerbose<AppLocales, AppLocalePrefixMode>
) {
  // Add trailing slash for consistent handling
  // both for the root as well as nested paths
  if (!pathname.endsWith('/')) {
    pathname += '/';
  }

  // Compare like `getPathnameMatch` (case-insensitive, no pattern matching)
  const lowerCasedPathname = pathname.toLowerCase();
  const match = getLocalePrefixes(locales, localePrefix).find(([, prefix]) =>
    lowerCasedPathname.startsWith(prefix.toLowerCase() + '/')
  );

  let result = match ? pathname.slice(match[1].length) : pathname;
  if (result !== '/') {
    result = normalizeTrailingSlash(result);
  }

  return result;
}

export function findCaseInsensitiveString(candidate: string, strings: Array<string>) {
  return strings.find((cur) => cur.toLowerCase() === candidate.toLowerCase());
}

export function getLocalePrefixes<
  AppLocales extends Locales,
  AppLocalePrefixMode extends LocalePrefixMode
>(
  locales: AppLocales,
  localePrefix: LocalePrefixConfigVerbose<AppLocales, AppLocalePrefixMode>,
  sort = true
): Array<[AppLocales[number], string]> {
  const prefixes = locales.map((locale) => [
    locale as AppLocales[number],
    getLocalePrefix(locale, localePrefix)
  ]);

  if (sort) {
    // More specific ones first
    prefixes.sort((a, b) => b[1].length - a[1].length);
  }

  return prefixes as Array<[AppLocales[number], string]>;
}

export function getPathnameMatch<
  AppLocales extends Locales,
  AppLocalePrefixMode extends LocalePrefixMode
>(
  pathname: string,
  locales: AppLocales,
  localePrefix: LocalePrefixConfigVerbose<AppLocales, AppLocalePrefixMode>,
  domain?: DomainConfig<AppLocales>
):
  | {
      locale: AppLocales[number];
      prefix: string;
      matchedPrefix: string;
      exact?: boolean;
    }
  | undefined {
  const localePrefixes = getLocalePrefixes(locales, localePrefix);

  // Sort to prioritize domain locales
  if (domain) {
    localePrefixes.sort(([localeA], [localeB]) => {
      if (localeA === domain.defaultLocale) return -1;
      if (localeB === domain.defaultLocale) return 1;

      const isLocaleAInDomain = domain.locales.includes(localeA);
      const isLocaleBInDomain = domain.locales.includes(localeB);
      if (isLocaleAInDomain && !isLocaleBInDomain) return -1;
      if (!isLocaleAInDomain && isLocaleBInDomain) return 1;

      return 0;
    });
  }

  for (const [locale, prefix] of localePrefixes) {
    let exact, matches;
    if (pathname === prefix || pathname.startsWith(prefix + '/')) {
      exact = matches = true;
    } else {
      const normalizedPathname = pathname.toLowerCase();
      const normalizedPrefix = prefix.toLowerCase();
      if (
        normalizedPathname === normalizedPrefix ||
        normalizedPathname.startsWith(normalizedPrefix + '/')
      ) {
        exact = false;
        matches = true;
      }
    }

    if (matches) {
      return {
        locale,
        prefix,
        matchedPrefix: pathname.slice(0, prefix.length),
        exact
      };
    }
  }
}

export function getRouteParams(template: string, pathname: string) {
  const normalizedPathname = normalizeTrailingSlash(pathname);
  const normalizedTemplate = normalizeTrailingSlash(template);

  const values = matchTemplate(normalizedTemplate, normalizedPathname);
  if (!values) return undefined;
  const params: Record<string, string> = {};
  const keys = normalizedTemplate.match(/\[([^\]]+)\]/g) ?? [];
  for (let i = 0; i < values.length; i++) {
    const rawKey = keys[i];
    if (!rawKey) continue;
    const key = rawKey.replace(/[[\]]/g, '');
    params[key] = values[i] ?? '';
  }
  return params;
}

export function formatPathnameTemplate(template: string, params?: Record<string, string>) {
  if (!params) return template;

  // A single pass, so an inserted value is never read as a placeholder itself
  return template.replace(/\[\[?([^\]]+)\]\]?/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(params, key) ? params[key] : match
  );
}

export function formatPathname(
  pathname: string,
  prefix: string | undefined,
  search: string | undefined
) {
  let result = pathname;

  if (prefix) {
    result = prefixPathname(prefix, result);
  }

  if (search) {
    result += search;
  }
  return result;
}

export function getHost(requestHeaders: Headers) {
  return requestHeaders.get('x-forwarded-host') ?? requestHeaders.get('host') ?? undefined;
}

export function isLocaleSupportedOnDomain<AppLocales extends Locales>(
  locale: Locale,
  domain: DomainConfig<AppLocales>
) {
  return domain.defaultLocale === locale || domain.locales.includes(locale);
}

export function getBestMatchingDomain<AppLocales extends Locales>(
  curHostDomain: DomainConfig<AppLocales> | undefined,
  locale: Locale,
  domainsConfig: DomainsConfig<AppLocales>
) {
  let domainConfig;

  // Prio 1: Stay on current domain
  if (curHostDomain && isLocaleSupportedOnDomain(locale, curHostDomain)) {
    domainConfig = curHostDomain;
  }

  // Prio 2: Use alternative domain with matching default locale
  if (!domainConfig) {
    domainConfig = domainsConfig.find((cur) => cur.defaultLocale === locale);
  }

  // Prio 3: Use alternative domain that supports the locale
  if (!domainConfig) {
    domainConfig = domainsConfig.find((cur) => cur.locales.includes(locale));
  }

  return domainConfig;
}

export function applyBasePath(pathname: string, basePath: string) {
  return normalizeTrailingSlash(basePath + pathname);
}

export function getLocaleAsPrefix<AppLocales extends Locales>(locale: AppLocales[number]) {
  return `/${locale}`;
}

/**
 * Decodes only percent-encodings that browsers produce themselves:
 * uppercase UTF-8 sequences for non-ASCII characters and a subset of the
 * ASCII characters in the WHATWG path percent-encode set (`"`, `<`, `>`,
 * `^`, `` ` ``, `{`, `}`). Other encodings (e.g. `%61` for `a`, `%09`,
 * `%20`, `%25` or lowercase hex digits) are kept, so that every result of
 * this function corresponds to exactly one encoded pathname.
 *
 * - https://url.spec.whatwg.org/#path-percent-encode-set
 * - https://www.rfc-editor.org/rfc/rfc3986#section-2.1
 * - https://www.rfc-editor.org/rfc/rfc3986#section-6.2.2
 *
 * Throws for malformed pathnames (e.g. /%).
 */
export function decodePathname(pathname: string) {
  // Validate only (throws for malformed pathnames, e.g. `/%`)
  decodeURI(pathname);

  return pathname.replace(
    /%(?:[CD][\dA-F]|E[\dA-F]%[89AB][\dA-F]|F[0-4](?:%[89AB][\dA-F]){2})%[89AB][\dA-F]|%(?:22|3[CE]|5E|60|7[BD])/g,
    decodeURIComponent
  );
}

export function sanitizePathname(pathname: string) {
  // Prevents protocol-relative redirect targets (e.g. '//example.org'):
  // '/en////example.org' → '/en/example.org'        (consecutive slashes)
  // '/en/\\example.org'  → '/en/%5Cexample.org'     (backslash → %5C)
  // '/en/\t/example.org' → '/en/example.org'        (TAB, LF, CR)
  //
  // `decodePathname` doesn't produce backslashes, TAB, LF or CR and the
  // WHATWG URL parser converts or removes raw ones, so these are defensive.
  return pathname
    .replace(/\\/g, '%5C')
    .replace(/[\t\n\r]/g, '')
    .replace(/\/+/g, '/');
}
