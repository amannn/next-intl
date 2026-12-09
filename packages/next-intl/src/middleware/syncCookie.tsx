import type {NextRequest, NextResponse} from 'next/server.js';
import type {Locale} from 'use-intl';
import type {
  InitializedLocaleCookieConfig,
  ResolvedRoutingConfig
} from '../routing/config.tsx';
import type {
  DomainConfig,
  DomainsConfig,
  LocalePrefixMode,
  Locales,
  Pathnames
} from '../routing/types.tsx';
import {getAcceptLanguageLocale} from './resolveLocale.tsx';

export default function syncCookie<
  AppLocales extends Locales,
  AppLocalePrefixMode extends LocalePrefixMode,
  AppPathnames extends Pathnames<AppLocales> | undefined,
  AppDomains extends DomainsConfig<AppLocales> | undefined
>(
  request: NextRequest,
  response: NextResponse,
  locale: Locale,
  routing: Pick<
    ResolvedRoutingConfig<
      AppLocales,
      AppLocalePrefixMode,
      AppPathnames,
      AppDomains
    >,
    'locales' | 'defaultLocale'
  > & {
    localeCookie: InitializedLocaleCookieConfig;
  },
  domain?: DomainConfig<AppLocales>
) {
  if (!routing.localeCookie) return;

  // Only document requests indicate that the user is actually
  // navigating to a page—in contrast to background requests of the
  // client-side router like prefetches and cache revalidations.
  // E.g. as of Next.js 16.3, the router revalidates previously
  // visited routes after a navigation, including routes of a locale
  // the user has just switched away from. Updating the cookie based
  // on such a request would overwrite the locale that was just set
  // when switching the locale. Note that Next.js strips router
  // headers like `Next-Router-Prefetch` before invoking the
  // middleware, therefore `Sec-Fetch-Dest` is used to detect
  // background requests. Locale switches via a soft navigation
  // update the cookie on the client side.
  const secFetchDest = request.headers.get('sec-fetch-dest');
  if (secFetchDest != null && secFetchDest !== 'document') return;

  const {name, ...rest} = routing.localeCookie;
  const hasLocaleCookie = request.cookies.has(name);
  const hasOutdatedCookie =
    hasLocaleCookie && request.cookies.get(name)?.value !== locale;

  if (hasOutdatedCookie) {
    response.cookies.set(name, locale, {
      path: request.nextUrl.basePath || undefined,
      ...rest
    });
  } else if (!hasLocaleCookie) {
    const acceptLanguageLocale = getAcceptLanguageLocale(
      request.headers,
      domain?.locales || routing.locales,
      routing.defaultLocale
    );
    if (acceptLanguageLocale !== locale) {
      response.cookies.set(name, locale, {
        path: request.nextUrl.basePath || undefined,
        ...rest
      });
    }
  }
}
