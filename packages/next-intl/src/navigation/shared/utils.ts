import type {ParsedUrlQueryInput} from 'node:querystring';
import type {UrlObject} from 'url';
import type {Locale} from 'use-intl';
import type {ResolvedRoutingConfig} from '../../routing/config.ts';
import type {DomainsConfig, LocalePrefixMode, Locales, Pathnames} from '../../routing/types.ts';
import {
  getLocalePrefix,
  getLocalizedTemplate,
  getSortedPathnames,
  isLocalizableHref,
  matchesPathname,
  normalizeTrailingSlash,
  prefixPathname
} from '../../shared/utils.ts';
import type {ParamsTemplate} from './StrictParams.ts';
import type StrictParams from './StrictParams.ts';

type SearchParamValue = ParsedUrlQueryInput[keyof ParsedUrlQueryInput];

// Pathnames are grouped by their params template (their dynamic segments in
// order), so that a union of pathnames that share their params (e.g. from a
// navigation config) can be checked against a single member. One member per
// pathname would require TypeScript to check each pathname of the union
// separately, which it gives up on beyond 25 pathnames
// (see https://github.com/amannn/next-intl/issues/726).
// The conditional type is required: without it, declarations emitted for apps
// reference `HrefOrHrefWithParams` by name, which apps with `declaration: true`
// can't do since it's internal (TS2883). `infer` binds the groups to a type
// variable: `keyof PathnamesByParamsTemplate<Pathname>` is resolved incorrectly
// by TypeScript < 5.4 once `Pathname` is instantiated, and the binding keeps the
// inlined declarations small. Its constraint lets the implementation read
// `pathname` while `Pathname` is generic.
type HrefOrHrefWithParamsImpl<Pathname, Other> = [Pathname] extends [never]
  ? never
  : PathnamesByParamsTemplate<Pathname> extends infer Groups extends Record<PropertyKey, unknown>
    ? {
        [Template in keyof Groups]: HrefForParamsTemplate<
          // Lets the implementation read `pathname` while `Pathname` is generic. An
          // intersection would keep pairs of template literal types, e.g.
          // `/users/${string}` & `/[orgSlug]/${string}`, and accept their params
          Extract<Groups[Template], Pathname>,
          Template,
          Other
        >;
      }[keyof Groups]
    : never;

// Keys that aren't strings stay separate, e.g. `number` for `Record<string, string>`
// (whose `keyof` is `string | number`) so that `{pathname: string | number}` isn't accepted
type PathnamesByParamsTemplate<Pathname> = {
  [Key in Pathname & PropertyKey as Key extends string ? ParamsTemplate<Key> : Key]: Key;
};

// Minor false positive: A route that has both optional and
// required params will allow optional params.
type HrefForParamsTemplate<Pathname, Template, Other> = Template extends `${string}[[...${string}`
  ? // Optional catch-all
    Pathname | ({pathname: Pathname; params?: StrictParams<Template>} & Other)
  : Template extends `${string}[${string}`
    ? // Required catch-all & regular params
      {pathname: Pathname; params: StrictParams<Template>} & Other
    : // No params
      Pathname | ({pathname: Pathname} & Other);

// For `Link`
export type HrefOrUrlObjectWithParams<Pathname> = HrefOrHrefWithParamsImpl<
  Pathname,
  Omit<UrlObject, 'pathname'>
>;

export type QueryParams = Record<string, SearchParamValue>;

// For `getPathname` (hence also its consumers: `redirect`, `useRouter`, …)
export type HrefOrHrefWithParams<Pathname> = HrefOrHrefWithParamsImpl<
  Pathname,
  {query?: QueryParams | string}
>;

export function normalizeNameOrNameWithParams<Pathname>(
  href:
    | HrefOrHrefWithParams<Pathname>
    | {
        locale: Locale;
        href: HrefOrHrefWithParams<Pathname>;
      }
): {
  pathname: Pathname;
  params?: StrictParams<Pathname>;
  query?: QueryParams | string;
} {
  return typeof href === 'string'
    ? {pathname: href as Pathname}
    : (href as {
        pathname: Pathname;
        params?: StrictParams<Pathname>;
        query?: QueryParams | string;
      });
}

export function serializeSearchParams(searchParams: QueryParams | string) {
  if (typeof searchParams === 'string') {
    if (!searchParams || searchParams === '?') {
      return '';
    }
    return searchParams.startsWith('?') ? searchParams : '?' + searchParams;
  }

  function serializeValue(value: SearchParamValue) {
    return String(value);
  }

  const urlSearchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (Array.isArray(value)) {
      value.forEach((cur) => {
        urlSearchParams.append(key, serializeValue(cur));
      });
    } else {
      urlSearchParams.set(key, serializeValue(value));
    }
  }
  const str = urlSearchParams.toString();
  return str ? '?' + str : '';
}

type StrictUrlObject<Pathname> = Omit<UrlObject, 'pathname'> & {
  pathname: Pathname;
};

export function compileLocalizedPathname<AppLocales extends Locales, Pathname>(opts: {
  locale: AppLocales[number];
  pathname: Pathname;
  params?: StrictParams<Pathname>;
  pathnames: Pathnames<AppLocales>;
  query?: QueryParams | string;
}): string;
export function compileLocalizedPathname<AppLocales extends Locales, Pathname>(opts: {
  locale: AppLocales[number];
  pathname: StrictUrlObject<Pathname>;
  params?: StrictParams<Pathname>;
  pathnames: Pathnames<AppLocales>;
  query?: QueryParams | string;
}): UrlObject;
export function compileLocalizedPathname<AppLocales extends Locales, Pathname>({
  pathname,
  locale,
  params,
  pathnames,
  query
}: {
  locale: AppLocales[number];
  pathname: keyof typeof pathnames | StrictUrlObject<keyof typeof pathnames>;
  params?: StrictParams<Pathname>;
  pathnames: Pathnames<AppLocales>;
  query?: QueryParams | string;
}) {
  function compilePath(value: string) {
    const pathnameConfig = pathnames[value];

    let compiled: string;
    if (pathnameConfig) {
      const template = getLocalizedTemplate(pathnameConfig, locale, value);
      compiled = template;

      if (params) {
        Object.entries(params).forEach(([key, paramValue]) => {
          let regexp: string, replacer: string;

          if (Array.isArray(paramValue)) {
            regexp = `(\\[)?\\[...${key}\\](\\])?`;
            replacer = paramValue.map((v) => String(v)).join('/');
          } else {
            regexp = `\\[${key}\\]`;
            replacer = String(paramValue);
          }

          compiled = compiled.replace(new RegExp(regexp, 'g'), () => replacer);
        });
      }

      // Clean up optional catch-all segments that were not replaced
      compiled = compiled.replace(/\[\[\.\.\..+\]\]/g, '');
      if (process.env.NODE_ENV !== 'production' && compiled.includes('[')) {
        // Next.js throws anyway, therefore better provide a more helpful error message
        throw new Error(
          `Insufficient params provided for localized pathname.\nTemplate: ${template}\nParams: ${JSON.stringify(
            params
          )}`
        );
      }

      // `new URL()` resolves dot segments in param values, which can leave
      // several leading slashes. Keep one, so the result is never read as
      // a protocol-relative URL.
      compiled = encodePathname(compiled).replace(/^\/{2,}/, '/');
    } else {
      // Unknown pathnames
      compiled = value;
    }

    compiled = normalizeTrailingSlash(compiled);

    if (query) {
      // This also encodes non-ASCII characters by
      // using `new URLSearchParams()` internally
      compiled += serializeSearchParams(query);
    }

    return compiled;
  }

  if (typeof pathname === 'string') {
    return compilePath(pathname);
  } else {
    const {pathname: internalPathname, ...rest} = pathname;
    const compiled = compilePath(internalPathname);
    const result: UrlObject = {...rest, pathname: compiled};
    return result;
  }
}

function encodePathname(pathname: string) {
  // Generally, to comply with RFC 3986 and Google's best practices for URL structures
  // (https://developers.google.com/search/docs/crawling-indexing/url-structure),
  // we should always encode non-ASCII characters.
  //
  // There are two places where next-intl interacts with potentially non-ASCII URLs:
  // 1. Middleware: When mapping a localized pathname to a non-localized pathname internally
  // 2. Navigation APIs: When generating a URLs to be used for <Link /> & friends
  //
  // Next.js normalizes incoming pathnames to always be encoded, therefore we can safely
  // decode them there (see middleware.ts). On the other hand, Next.js doesn't consistently
  // encode non-ASCII characters that are passed to navigation APIs:
  // 1. <Link /> doesn't encode non-ASCII characters
  // 2. useRouter() uses `new URL()` internally, which will encode—but only if necessary
  // 3. redirect() uses useRouter() on the client, but on the server side only
  //    assigns the location header without encoding.
  //
  // In addition to this, for getPathname() we need to encode non-ASCII characters.
  //
  // Therefore, the bottom line is that next-intl should take care of encoding non-ASCII
  // characters in all cases, but can rely on `new URL()` to not double-encode characters.
  return new URL(pathname, 'http://l').pathname;
}

export function getRoute<AppLocales extends Locales>(
  locale: AppLocales[number],
  pathname: string,
  pathnames: Pathnames<AppLocales>
): keyof Pathnames<AppLocales> {
  const sortedPathnames = getSortedPathnames(pathnames);
  const decoded = decodeURI(pathname);

  for (const internalPathname of sortedPathnames) {
    const localizedPathnamesOrPathname = pathnames[internalPathname];
    if (typeof localizedPathnamesOrPathname === 'string') {
      const localizedPathname = localizedPathnamesOrPathname;
      if (matchesPathname(localizedPathname, decoded)) {
        return internalPathname;
      }
    } else {
      if (
        matchesPathname(
          getLocalizedTemplate(localizedPathnamesOrPathname, locale, internalPathname),
          decoded
        )
      ) {
        return internalPathname;
      }
    }
  }

  return pathname as keyof Pathnames<AppLocales>;
}

export function getBasePath() {
  try {
    // Provided via `env` setting in `next.config.js` via the plugin
    return process.env._next_intl_base_path || '';
  } catch {
    return '';
  }
}

export function applyPathnamePrefix<
  AppLocales extends Locales,
  AppLocalePrefixMode extends LocalePrefixMode,
  AppPathnames extends Pathnames<AppLocales> | undefined,
  AppDomains extends DomainsConfig<AppLocales> | undefined
>(
  pathname: string,
  locale: Locales[number],
  routing: Pick<
    ResolvedRoutingConfig<AppLocales, AppLocalePrefixMode, AppPathnames, AppDomains>,
    'localePrefix' | 'domains'
  > &
    Partial<
      Pick<
        ResolvedRoutingConfig<AppLocales, AppLocalePrefixMode, AppPathnames, AppDomains>,
        'defaultLocale'
      >
    >,
  force?: boolean
): string {
  const {mode: routingMode} = routing.localePrefix;

  let shouldPrefix;
  if (force !== undefined) {
    shouldPrefix = force;
  } else if (isLocalizableHref(pathname)) {
    // Since locales are unique per domain, there should be
    // only one domain that contains the locale
    const domain = routing.domains?.find((cur) => cur.locales.includes(locale));

    // Domains can override the mode
    const mode = domain?.localePrefix || routingMode;

    if (mode === 'always') {
      shouldPrefix = true;
    } else if (mode === 'as-needed') {
      shouldPrefix = domain ? locale !== domain.defaultLocale : locale !== routing.defaultLocale;
    }
  }

  return shouldPrefix
    ? prefixPathname(getLocalePrefix(locale, routing.localePrefix), pathname)
    : pathname;
}

export function validateReceivedConfig<
  AppLocales extends Locales,
  AppLocalePrefixMode extends LocalePrefixMode,
  AppPathnames extends Pathnames<AppLocales> | undefined,
  AppDomains extends DomainsConfig<AppLocales> | undefined
>(
  config: Partial<
    Pick<
      ResolvedRoutingConfig<AppLocales, AppLocalePrefixMode, AppPathnames, AppDomains>,
      'defaultLocale' | 'localePrefix'
    >
  >
) {
  if (config.localePrefix?.mode === 'as-needed' && !('defaultLocale' in config)) {
    throw new Error("`localePrefix: 'as-needed' requires a `defaultLocale`.");
  }
}
