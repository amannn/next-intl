import {useRouter as useNextRouter} from 'next/navigation.js';
import {useMemo} from 'react';
import {type Locale, useLocale} from 'use-intl';
import type {
  RoutingConfigLocalizedNavigation,
  RoutingConfigSharedNavigation
} from '../../routing/config.ts';
import type {DomainsConfig, LocalePrefixMode, Locales, Pathnames} from '../../routing/types.ts';
import createSharedNavigationFns from '../shared/createSharedNavigationFns.tsx';
import syncLocaleCookie from '../shared/syncLocaleCookie.ts';
import {getRoute} from '../shared/utils.ts';
import useBasePathname from './useBasePathname.ts';

export default function createNavigation<
  const AppLocales extends Locales,
  const AppLocalePrefixMode extends LocalePrefixMode = 'always',
  const AppPathnames extends Pathnames<AppLocales> = never,
  const AppDomains extends DomainsConfig<AppLocales> = never
>(
  routing?: [AppPathnames] extends [never]
    ? RoutingConfigSharedNavigation<AppLocales, AppLocalePrefixMode, AppDomains> | undefined
    : RoutingConfigLocalizedNavigation<AppLocales, AppLocalePrefixMode, AppPathnames, AppDomains>
) {
  const {Link, config, getPathname, ...redirects} = createSharedNavigationFns(useLocale, routing);

  /** @see https://next-intl.dev/docs/routing/navigation#usepathname */
  function usePathname(): [AppPathnames] extends [never] ? string : keyof AppPathnames {
    const pathname = useBasePathname(config);
    const locale = useLocale();

    // @ts-expect-error -- Mirror the behavior from Next.js, where `null` is returned when `usePathname` is used outside of Next, but the types indicate that a string is always returned.
    return useMemo(
      () =>
        pathname &&
        // @ts-expect-error -- This is fine
        config.pathnames
          ? getRoute(
              locale,
              pathname,
              // @ts-expect-error -- This is fine
              config.pathnames
            )
          : pathname,
      [locale, pathname]
    );
  }

  function useRouter() {
    const router = useNextRouter();
    const curLocale = useLocale();

    return useMemo(() => {
      function createHandler<Options, Fn extends (href: string, options?: Options) => void>(
        fn: Fn,
        {isPrefetch = false}: {isPrefetch?: boolean} = {}
      ) {
        return function handler(
          href: Parameters<typeof getPathname>[0]['href'],
          options?: Partial<Options> & {locale?: Locale}
        ): void {
          const {locale: nextLocale, ...rest} = options || {};

          const pathname = getPathname({
            href,
            locale: nextLocale || curLocale,
            // Always include a prefix when changing locales. Theoretically,
            // this is only necessary for the case described in #2020. However,
            // the full detection is rather expensive, and this behavior is
            // consistent with the `Link` component. The downside is an
            // additional redirect for users in other situations. Locale
            // changes should be rare though, so this might be fine.
            forcePrefix: nextLocale != null || undefined
          });

          const args: [href: string, options?: Options] = [pathname];
          if (Object.keys(rest).length > 0) {
            // @ts-expect-error -- This is fine
            args.push(rest);
          }

          if (isPrefetch) {
            // The user hasn't switched the locale yet, so the cookie has to stay
            // as is. If the middleware redirects to an unprefixed pathname, the
            // response would therefore be in the current locale.
            const isSwitchingLocale = nextLocale != null && nextLocale !== curLocale;
            if (isSwitchingLocale && getPathname({href, locale: nextLocale}) !== pathname) {
              return;
            }
          } else {
            syncLocaleCookie(config.localeCookie, curLocale, nextLocale);
          }

          fn(...args);
        };
      }

      return {
        ...router,
        /** @see https://next-intl.dev/docs/routing/navigation#userouter */
        push: createHandler<Parameters<typeof router.push>[1], typeof router.push>(router.push),
        /** @see https://next-intl.dev/docs/routing/navigation#userouter */
        replace: createHandler<Parameters<typeof router.replace>[1], typeof router.replace>(
          router.replace
        ),
        /** @see https://next-intl.dev/docs/routing/navigation#userouter */
        prefetch: createHandler<Parameters<typeof router.prefetch>[1], typeof router.prefetch>(
          router.prefetch,
          {isPrefetch: true}
        )
      };
    }, [curLocale, router]);
  }

  return {
    ...redirects,
    Link,
    usePathname,
    useRouter,
    getPathname
  };
}
