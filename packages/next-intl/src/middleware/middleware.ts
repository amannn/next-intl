import {type NextRequest, NextResponse} from 'next/server.js';
import {receiveRoutingConfig, type RoutingConfig} from '../routing/config.ts';
import type {DomainsConfig, LocalePrefixMode, Locales, Pathnames} from '../routing/types.ts';
import {HEADER_LOCALE_NAME} from '../shared/constants.ts';
import {
  getLocalePrefix,
  getLocalizedTemplate,
  getSortedPathnames,
  matchesPathname,
  normalizeTrailingSlash
} from '../shared/utils.ts';
import getAlternateLinksHeaderValue from './getAlternateLinksHeaderValue.ts';
import resolveLocale from './resolveLocale.ts';
import syncCookie from './syncCookie.ts';
import {
  applyBasePath,
  decodePathname,
  formatPathname,
  formatTemplatePathname,
  getBestMatchingDomain,
  getInternalTemplate,
  getLocaleAsPrefix,
  getNormalizedPathname,
  getPathnameMatch,
  isLocaleSupportedOnDomain,
  sanitizePathname
} from './utils.ts';

export default function createMiddleware<
  const AppLocales extends Locales,
  const AppLocalePrefixMode extends LocalePrefixMode = 'always',
  const AppPathnames extends Pathnames<AppLocales> = never,
  const AppDomains extends DomainsConfig<AppLocales> = never
>(routing: RoutingConfig<AppLocales, AppLocalePrefixMode, AppPathnames, AppDomains>) {
  const resolvedRouting = receiveRoutingConfig(routing);

  return function middleware(request: NextRequest) {
    let unsafeExternalPathname: string;
    try {
      unsafeExternalPathname = decodePathname(request.nextUrl.pathname);
    } catch {
      // In case an invalid pathname is encountered, forward
      // it to Next.js which in turn responds with a 400
      return NextResponse.next();
    }

    // Sanitize malicious URIs to prevent open redirect attacks
    const externalPathname = sanitizePathname(unsafeExternalPathname);

    const {domain, locale} = resolveLocale(
      resolvedRouting,
      request.headers,
      request.cookies,
      externalPathname
    );

    const hasMatchedDefaultLocale = domain
      ? domain.defaultLocale === locale
      : locale === resolvedRouting.defaultLocale;

    const domainsConfig =
      resolvedRouting.domains?.filter((curDomain) =>
        isLocaleSupportedOnDomain(locale, curDomain)
      ) || [];
    const hasUnknownHost = resolvedRouting.domains != null && !domain;

    function next(url: string) {
      const urlObj = new URL(url, request.url);

      if (request.nextUrl.basePath) {
        urlObj.pathname = applyBasePath(urlObj.pathname, request.nextUrl.basePath);
      }

      const headers = new Headers(request.headers);
      headers.set(HEADER_LOCALE_NAME, locale);

      const isRewriteNecessary =
        normalizeTrailingSlash(request.nextUrl.pathname) !==
        normalizeTrailingSlash(urlObj.pathname);
      if (isRewriteNecessary) {
        return NextResponse.rewrite(urlObj, {request: {headers}});
      } else {
        return NextResponse.next({request: {headers}});
      }
    }

    function redirect(url: string, redirectDomain?: string) {
      const urlObj = new URL(url, request.url);

      urlObj.pathname = normalizeTrailingSlash(urlObj.pathname);

      if (domainsConfig.length > 0 && !redirectDomain && domain) {
        const bestMatchingDomain = getBestMatchingDomain(domain, locale, domainsConfig);
        if (bestMatchingDomain) {
          redirectDomain = bestMatchingDomain.domain;
          const redirectDomainMode =
            bestMatchingDomain.localePrefix || resolvedRouting.localePrefix.mode;
          if (bestMatchingDomain.defaultLocale === locale && redirectDomainMode === 'as-needed') {
            urlObj.pathname = getNormalizedPathname(
              urlObj.pathname,
              resolvedRouting.locales,
              resolvedRouting.localePrefix
            );
          }
        }
      }

      if (redirectDomain) {
        urlObj.host = redirectDomain;

        if (request.headers.get('x-forwarded-host')) {
          urlObj.protocol = request.headers.get('x-forwarded-proto') ?? request.nextUrl.protocol;

          const redirectDomainPort = redirectDomain.split(':')[1] as string | undefined;
          urlObj.port = redirectDomainPort ?? request.headers.get('x-forwarded-port') ?? '';
        }
      }

      if (request.nextUrl.basePath) {
        urlObj.pathname = applyBasePath(urlObj.pathname, request.nextUrl.basePath);
      }

      hasRedirected = true;
      return NextResponse.redirect(urlObj.toString());
    }

    const unprefixedExternalPathname = getNormalizedPathname(
      externalPathname,
      resolvedRouting.locales,
      resolvedRouting.localePrefix
    );

    const pathnameMatch = getPathnameMatch(
      externalPathname,
      resolvedRouting.locales,
      resolvedRouting.localePrefix,
      domain
    );
    const hasLocalePrefix = pathnameMatch != null;

    // Use domain-specific localePrefix mode if available, otherwise use global mode
    const effectiveLocalePrefixMode = domain?.localePrefix || resolvedRouting.localePrefix.mode;

    const isUnprefixedRouting =
      effectiveLocalePrefixMode === 'never' ||
      (hasMatchedDefaultLocale && effectiveLocalePrefixMode === 'as-needed');

    let response;
    let internalTemplateName: string | undefined;
    let hasRedirected: boolean | undefined;

    let unprefixedInternalPathname = unprefixedExternalPathname;
    const pathnames = (resolvedRouting as any).pathnames as AppPathnames | undefined;
    if (pathnames) {
      let resolvedTemplateLocale: AppLocales[number] | undefined;
      [resolvedTemplateLocale, internalTemplateName] = getInternalTemplate(
        pathnames,
        unprefixedExternalPathname,
        locale
      ) as [AppLocales[number] | undefined, string | undefined];

      if (internalTemplateName) {
        const pathnameConfig = pathnames[internalTemplateName];
        const localeTemplate: string = getLocalizedTemplate(
          pathnameConfig,
          locale,
          internalTemplateName
        );

        let sourcePathname = unprefixedExternalPathname;
        let sourceTemplate: string | undefined;
        if (matchesPathname(localeTemplate, unprefixedExternalPathname)) {
          const internalPathname = formatTemplatePathname(
            unprefixedExternalPathname,
            localeTemplate,
            internalTemplateName
          );
          if (internalPathname) {
            const servedTemplate = getSortedPathnames(pathnames).find((template) =>
              matchesPathname(template, internalPathname)
            );
            if (!servedTemplate || servedTemplate === internalTemplateName) {
              unprefixedInternalPathname = internalPathname;
            } else {
              // Next.js prefers a more specific route for this
              // pathname, which has its own localized pathname
              sourcePathname = internalPathname;
              sourceTemplate = internalTemplateName = servedTemplate;
            }
          }
        } else if (resolvedTemplateLocale) {
          // A localized pathname from another locale has matched
          sourceTemplate = getLocalizedTemplate(
            pathnameConfig,
            resolvedTemplateLocale,
            internalTemplateName
          );
        } else {
          // An internal pathname has matched that
          // doesn't have a localized pathname
          sourceTemplate = internalTemplateName;
        }

        const redirectPathname =
          sourceTemplate &&
          formatTemplatePathname(
            sourcePathname,
            sourceTemplate,
            getLocalizedTemplate(pathnames[internalTemplateName], locale, internalTemplateName)
          );
        if (redirectPathname) {
          const localePrefix = isUnprefixedRouting
            ? undefined
            : getLocalePrefix(locale, resolvedRouting.localePrefix);
          response = redirect(
            formatPathname(redirectPathname, localePrefix, request.nextUrl.search)
          );
        }
      }
    }

    if (!response) {
      if (unprefixedInternalPathname === '/' && !hasLocalePrefix) {
        if (isUnprefixedRouting) {
          response = next(
            formatPathname(
              unprefixedInternalPathname,
              getLocaleAsPrefix(locale),
              request.nextUrl.search
            )
          );
        } else {
          response = redirect(
            formatPathname(
              unprefixedExternalPathname,
              getLocalePrefix(locale, resolvedRouting.localePrefix),
              request.nextUrl.search
            )
          );
        }
      } else {
        const internalHref = formatPathname(
          unprefixedInternalPathname,
          getLocaleAsPrefix(locale),
          request.nextUrl.search
        );

        if (hasLocalePrefix) {
          const externalHref = formatPathname(
            unprefixedExternalPathname,
            pathnameMatch.prefix,
            request.nextUrl.search
          );

          if (effectiveLocalePrefixMode === 'never') {
            response = redirect(
              formatPathname(unprefixedExternalPathname, undefined, request.nextUrl.search)
            );
          } else if (pathnameMatch.exact) {
            if (hasMatchedDefaultLocale && isUnprefixedRouting) {
              response = redirect(
                formatPathname(unprefixedExternalPathname, undefined, request.nextUrl.search)
              );
            } else {
              if (resolvedRouting.domains) {
                const pathDomain = getBestMatchingDomain(
                  domain,
                  pathnameMatch.locale,
                  domainsConfig
                );

                if (domain?.domain !== pathDomain?.domain && !hasUnknownHost) {
                  response = redirect(externalHref, pathDomain?.domain);
                } else {
                  response = next(internalHref);
                }
              } else {
                response = next(internalHref);
              }
            }
          } else {
            response = redirect(externalHref);
          }
        } else {
          if (isUnprefixedRouting) {
            response = next(internalHref);
          } else {
            response = redirect(
              formatPathname(
                unprefixedExternalPathname,
                getLocalePrefix(locale, resolvedRouting.localePrefix),
                request.nextUrl.search
              )
            );
          }
        }
      }
    }

    syncCookie(request, response, locale, resolvedRouting, domain);

    if (
      !hasRedirected &&
      effectiveLocalePrefixMode !== 'never' &&
      resolvedRouting.alternateLinks &&
      resolvedRouting.locales.length > 1
    ) {
      response.headers.set(
        'Link',
        getAlternateLinksHeaderValue({
          routing: resolvedRouting,
          internalTemplateName,
          localizedPathnames:
            internalTemplateName != null && pathnames ? pathnames[internalTemplateName] : undefined,
          request,
          resolvedLocale: locale
        })
      );
    }

    return response;
  };
}
