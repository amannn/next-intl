// @vitest-environment jsdom

import {render, screen} from '@testing-library/react';
import {
  permanentRedirect as nextPermanentRedirect,
  redirect as nextRedirect,
  RedirectType
} from 'next/navigation.js';
import {renderToString} from 'react-dom/server';
import {type Locale, useLocale} from 'use-intl';
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test';
import {defineRouting, type DomainsConfig, type Pathnames} from '../routing.ts';
import createNavigationClient from './react-client/createNavigation.ts';
import createNavigationServer from './react-server/createNavigation.ts';
import getServerLocale from './react-server/getServerLocale.ts';

vi.mock('react');
vi.mock('next/navigation.js', async () => ({
  ...(await vi.importActual('next/navigation.js')),
  redirect: vi.fn(),
  permanentRedirect: vi.fn()
}));
vi.mock('./react-server/getServerLocale');
vi.mock('use-intl', async () => ({
  ...(await vi.importActual('use-intl')),
  useLocale: vi.fn(() => 'en')
}));

function mockCurrentLocale(locale: Locale) {
  // Enable synchronous rendering without having to suspend
  const value = locale;
  const promise = Promise.resolve(value);
  (promise as any).status = 'fulfilled';
  (promise as any).value = value;

  vi.mocked(getServerLocale).mockImplementation(() => promise);

  vi.mocked(useLocale).mockImplementation(() => locale);
}

beforeEach(() => {
  mockCurrentLocale('en');
});

const locales = ['en', 'de', 'ja'] as const;
const defaultLocale = 'en' as const;

const domains = [
  {
    defaultLocale: 'en',
    domain: 'example.com',
    locales: ['en']
  },
  {
    defaultLocale: 'de',
    domain: 'example.de',
    locales: ['de', 'ja']
  }
] satisfies DomainsConfig<typeof locales>;

const pathnames = {
  '/': '/',
  '/about': {
    en: '/about',
    de: '/ueber-uns',
    ja: '/約'
  },
  '/news/[articleSlug]-[articleId]': {
    en: '/news/[articleSlug]-[articleId]',
    de: '/neuigkeiten/[articleSlug]-[articleId]',
    ja: '/ニュース/[articleSlug]-[articleId]'
  },
  '/categories/[...parts]': {
    en: '/categories/[...parts]',
    de: '/kategorien/[...parts]',
    ja: '/カテゴリ/[...parts]'
  },
  '/catch-all/[[...parts]]': '/catch-all/[[...parts]]'
} satisfies Pathnames<typeof locales>;

// 30 sections, more than the 25 pathnames TypeScript compares one at a time
const letters = ['a', 'b', 'c', 'd', 'e'] as const;
const digits = [1, 2, 3, 4, 5, 6] as const;
const sections = letters.flatMap((letter) => digits.map((digit) => `${letter}${digit}` as const));
type Section = (typeof sections)[number];
type OrgPathname = `/[orgSlug]/${Section}`;
type OrgLastPathname = `/${Section}/[orgSlug]`;
type StaticPathname = `/static/${Section}`;
type ItemPathname = `/[orgSlug]/${Section}/[itemId]`;
type DocsPathname = `/docs/${Section}/[...parts]`;
type ArchivePathname = `/archive/${Section}/[[...parts]]`;

function getSectionPathnames<Pathname extends string>(getPathname: (section: Section) => Pathname) {
  return Object.fromEntries(
    sections.map((section) => [getPathname(section), getPathname(section)])
  ) as Record<Pathname, Pathname>;
}

const manyPathnames = {
  ...pathnames,
  ...getSectionPathnames((section): OrgPathname => `/[orgSlug]/${section}`),
  ...getSectionPathnames((section): OrgLastPathname => `/${section}/[orgSlug]`),
  ...getSectionPathnames((section): StaticPathname => `/static/${section}`),
  ...getSectionPathnames((section): ItemPathname => `/[orgSlug]/${section}/[itemId]`),
  ...getSectionPathnames((section): DocsPathname => `/docs/${section}/[...parts]`),
  ...getSectionPathnames((section): ArchivePathname => `/archive/${section}/[[...parts]]`)
} satisfies Pathnames<typeof locales>;

function runInRender(cb: () => void) {
  function Component() {
    cb();
    return null;
  }
  render(<Component />);
}

describe.each([
  {
    env: 'react-client',
    implementation: createNavigationClient
  },
  {
    env: 'react-server',
    implementation: createNavigationServer
  }
])('createNavigation ($env)', ({implementation: createNavigation}) => {
  describe("localePrefix: 'always'", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      localePrefix: 'always'
    });

    describe('createNavigation', () => {
      it('ensures `defaultLocale` is in `locales`', () => {
        // oxlint-disable-next-line no-unused-expressions
        () =>
          createNavigation({
            locales,
            // @ts-expect-error
            defaultLocale: 'zh',
            localePrefix: 'always'
          });
      });
    });

    describe('Link', () => {
      it('renders a prefix when currently on the default locale', () => {
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/en/about"');
      });

      it('renders a prefix when currently on a secondary locale', () => {
        mockCurrentLocale('de');
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/de/about"');
      });

      it('accepts search params', () => {
        const markup = renderToString(
          <Link href={{pathname: '/about', query: {foo: 'bar'}}}>About</Link>
        );
        expect(markup).toContain('href="/en/about?foo=bar"');
      });

      it('accepts search params and hashes as part of the pathname', () => {
        const markup = renderToString(<Link href="/about?foo=bar#top">About</Link>);
        expect(markup).toContain('href="/en/about?foo=bar#top"');
      });

      it('renders a prefix for a different locale', () => {
        // Being able to accept a string and not only a strictly typed locale is
        // important in order to be able to use a result from `useLocale()`.
        // This is less relevant for `Link`, but this should be in sync across
        // al navigation APIs (see https://github.com/amannn/next-intl/issues/1377)
        const locale = 'de' as string;

        const markup = renderToString(
          <Link href="/about" locale={locale}>
            Über uns
          </Link>
        );
        expect(markup).toContain('href="/de/about"');
        expect(markup).toContain('hrefLang="de"');
      });

      it('renders an object href with an external host', () => {
        render(
          <Link
            href={{
              pathname: '/about',
              query: {foo: 'bar'},
              host: 'www.test.de'
            }}
          >
            About
          </Link>
        );
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe(
          '//www.test.de/about?foo=bar'
        );
      });

      it('handles params', () => {
        render(
          <Link href="/news/launch-party-3" locale="de">
            About
          </Link>
        );
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe(
          '/de/news/launch-party-3'
        );
      });

      it('handles relative links correctly', () => {
        const markup = renderToString(<Link href="test">Test</Link>);
        expect(markup).toContain('href="test"');
      });

      it('handles object hrefs without a pathname correctly', () => {
        const markup = renderToString(<Link href={{query: {foo: 'bar'}}}>Test</Link>);
        expect(markup).toContain('href="?foo=bar"');
      });

      it('handles external links correctly', () => {
        const markup = renderToString(<Link href="https://example.com/test">Test</Link>);
        expect(markup).toContain('href="https://example.com/test"');
      });

      it('does not allow to receive params', () => {
        <Link
          href={{
            pathname: '/news/[articleSlug]-[articleId]',
            // @ts-expect-error -- This error is important when switching from localized pathnames to shared pathnames
            params: {
              articleSlug: 'launch-party',
              articleId: 3
            }
          }}
        />;
      });

      it('does not warn when setting the `prefetch` prop', () => {
        const consoleSpy = vi.spyOn(console, 'error');
        const markup = renderToString(
          <Link href="/about" prefetch>
            About
          </Link>
        );
        expect(markup).toContain('href="/en/about"');
        expect(consoleSpy).not.toHaveBeenCalled();
      });

      it('can use a locale from `useLocale`', () => {
        function Component() {
          const locale = useLocale();
          return <Link href="/about" locale={locale} />;
        }
        render(<Component />);
      });
    });

    describe('getPathname', () => {
      it('can be called for the default locale', () => {
        // Being able to accept a string and not only a strictly typed locale is
        // important in order to be able to use a result from `useLocale()`.
        // This is less relevant for `Link`, but this should be in sync across
        // al navigation APIs (see https://github.com/amannn/next-intl/issues/1377)
        const locale = 'en' as string;

        expect(getPathname({href: '/unknown', locale})).toBe('/en/unknown');
      });

      it('can be called for a secondary locale', () => {
        expect(getPathname({locale: 'de', href: '/about'})).toBe('/de/about');
      });

      it('can incorporate search params', () => {
        expect(
          getPathname({
            href: {
              pathname: '/about',
              query: {foo: 'bar'}
            },
            locale: 'en'
          })
        ).toBe('/en/about?foo=bar');
      });

      it('serializes `undefined` and `null` search params like `Link`', () => {
        const href = {pathname: '/about', query: {foo: undefined, bar: null}};
        render(<Link href={href}>About</Link>);
        const linkHref = screen.getByRole('link', {name: 'About'}).getAttribute('href');

        expect(linkHref).toBe('/en/about?foo=&bar=');
        expect(getPathname({href, locale: 'en'})).toBe(linkHref);
      });

      it('does not accept `query` on the root', () => {
        // oxlint-disable-next-line no-unused-expressions
        () =>
          getPathname({
            href: '/about',
            locale: 'en',
            // @ts-expect-error -- Not allowed
            query: {foo: 'bar'}
          });
      });

      it('does not accept `params` on href', () => {
        // oxlint-disable-next-line no-unused-expressions
        () =>
          getPathname({
            href: {
              pathname: '/users/[userId]',
              // @ts-expect-error -- Not allowed
              params: {userId: 3}
            },
            locale: 'en'
          });
      });

      it('requires a locale', () => {
        // Some background: This function can be used either in the `react-server`
        // or the `react-client` environment. Since the function signature doesn't
        // impose a limit on where it can be called (e.g. during rendering), we
        // can't determine the current locale in the `react-client` environment.
        // While we could theoretically retrieve the current locale in the
        // `react-server` environment we need a shared function signature that
        // works in either environment.

        // @ts-expect-error -- Missing locale
        // oxlint-disable-next-line no-unused-expressions
        () => getPathname({href: '/about'});
      });

      it('handles relative pathnames', () => {
        // Not really useful, but we silently support this
        expect(getPathname({locale: 'en', href: 'about'})).toBe('about');
      });

      it('handles external pathnames', () => {
        // Not really useful, but we silently support this
        expect(getPathname({locale: 'en', href: 'https://example.com/about'})).toBe(
          'https://example.com/about'
        );
      });

      it('does not allow to pass a domain', () => {
        // @ts-expect-error -- Domain is not supported
        getPathname({locale: 'en', href: '/', domain: 'example.com'});
      });

      it('does not accept the _forcePrefix flag', () => {
        getPathname(
          {locale: 'en', href: '/'},
          // @ts-expect-error -- Not supported
          true
        );
      });

      it('can use a locale from `useLocale`', () => {
        function Component() {
          const locale = useLocale();
          return getPathname({
            locale,
            href: '/about'
          });
        }
        render(<Component />);
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('can redirect for the default locale', () => {
        const locale = 'en' as string;
        runInRender(() => redirectFn({href: '/', locale}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en');
      });

      it('forwards a redirect type', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}, RedirectType.push));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en', RedirectType.push);
      });

      it('can redirect to a different locale', () => {
        runInRender(() => redirectFn({href: '/about', locale: 'de'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/de/about');
      });

      it('handles relative pathnames', () => {
        runInRender(() => redirectFn({href: 'about', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('about');
      });

      it('handles search params', () => {
        runInRender(() =>
          redirectFn({
            href: {pathname: '/about', query: {foo: 'bar'}},
            locale: 'en'
          })
        );
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en/about?foo=bar');
      });

      it('requires a locale', () => {
        // @ts-expect-error -- Object expected
        redirectFn('/');
        // @ts-expect-error -- Missing locale
        redirectFn({pathname: '/about'});
      });

      it('can use a locale from `useLocale`', () => {
        function Component() {
          const locale = useLocale();
          return redirectFn({href: '/about', locale});
        }
        render(<Component />);
      });
    });
  });

  describe("localePrefix: 'always', no `locales`", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      localePrefix: 'always'
    });

    describe('createNavigation', () => {
      it('can create navigation APIs with no arguments at all', () => {
        createNavigation();
      });

      it('cannot be used with `pathnames`', () => {
        // @ts-expect-error -- Missing locales
        createNavigation({pathnames});
      });
    });

    describe('Link', () => {
      it('renders a prefix for the current locale', () => {
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/en/about"');
      });

      it('renders a prefix for a different locale', () => {
        const markup = renderToString(
          <Link href="/about" locale="zh">
            About
          </Link>
        );
        expect(markup).toContain('href="/zh/about"');
      });
    });

    describe('getPathname', () => {
      it('adds a prefix for the default locale', () => {
        expect(getPathname({href: '/about', locale: 'en'})).toBe('/en/about');
      });

      it('adds a prefix for a secondary locale', () => {
        expect(getPathname({href: '/about', locale: 'zh'})).toBe('/zh/about');
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('can redirect for the default locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en');
      });
    });
  });

  describe("localePrefix: 'always', with `pathnames`", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      localePrefix: 'always',
      pathnames
    });

    describe('createNavigation', () => {
      it('requires `locales` for `pathnames`', () => {
        // @ts-expect-error -- Missing locales
        createNavigation({
          pathnames: {'/': '/'}
        });
      });

      it('can be called with a `routing` object', () => {
        createNavigation(
          defineRouting({
            locales: ['en', 'de'],
            defaultLocale: 'en'
          })
        );
        createNavigation(
          defineRouting({
            locales: ['en', 'de'],
            defaultLocale: 'en',
            pathnames: {
              home: '/',
              about: {
                en: '/about',
                de: '/ueber-uns'
              }
            }
          })
        );
      });
    });

    describe('Link', () => {
      it('renders a prefix when currently on the default locale', () => {
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/en/about"');
      });

      it('renders a prefix when currently on a secondary locale', () => {
        mockCurrentLocale('de');
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/de/ueber-uns"');
      });

      it('renders a prefix for a different locale', () => {
        const markup = renderToString(
          <Link href="/about" locale="de">
            Über uns
          </Link>
        );
        expect(markup).toContain('href="/de/ueber-uns"');
      });

      it('renders an object href', () => {
        render(<Link href={{pathname: '/about', query: {foo: 'bar'}}}>About</Link>);
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe(
          '/en/about?foo=bar'
        );
      });

      it('handles params', () => {
        render(
          <Link
            href={{
              pathname: '/news/[articleSlug]-[articleId]',
              params: {
                articleId: 3,
                articleSlug: 'launch-party'
              }
            }}
            locale="de"
          >
            About
          </Link>
        );
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe(
          '/de/neuigkeiten/launch-party-3'
        );
      });

      it('handles UTF-8 encoded pathnames', () => {
        const markup = renderToString(
          <Link
            href={{
              pathname: '/news/[articleSlug]-[articleId]',
              params: {
                articleId: 3,
                articleSlug: 'launch-party'
              },
              query: {
                foo: 'こんにちは'
              }
            }}
            locale="ja"
          >
            Create
          </Link>
        );
        expect(markup).toContain(
          'href="/ja/%E3%83%8B%E3%83%A5%E3%83%BC%E3%82%B9/launch-party-3?foo=%E3%81%93%E3%82%93%E3%81%AB%E3%81%A1%E3%81%AF"'
        );
      });

      it("doesn't double-encode already encoded params", () => {
        const markup = renderToString(
          <Link
            href={{
              pathname: '/news/[articleSlug]-[articleId]',
              params: {
                articleId: 3,
                articleSlug: encodeURIComponent('launch / party')
              }
            }}
            locale="en"
          >
            Create
          </Link>
        );
        expect(markup).toContain('href="/en/news/launch%20%2F%20party-3"');
      });

      it('handles relative pathnames', () => {
        // @ts-expect-error -- Validation is still on
        const markup = renderToString(<Link href="test">Test</Link>);
        expect(markup).toContain('href="test"');
      });

      it('handles unknown pathnames', () => {
        // @ts-expect-error -- Validation is still on
        const markup = renderToString(<Link href="/test">Test</Link>);
        expect(markup).toContain('href="/en/test"');
      });

      it('handles unknown pathnames with a hash', () => {
        // @ts-expect-error -- Validation is still on
        const markup = renderToString(<Link href="/test#foo">Test</Link>);
        expect(markup).toContain('href="/en/test#foo"');
      });

      it('handles external links correctly', () => {
        const markup = renderToString(
          // @ts-expect-error -- Validation is still on
          <Link href="https://example.com/test">Test</Link>
        );
        expect(markup).toContain('href="https://example.com/test"');
      });

      it('restricts invalid usage', () => {
        // @ts-expect-error -- Unknown pathname
        <Link href="/unknown" />;
        // @ts-expect-error -- Missing params (this error is important when switching from shared pathnames to localized pathnames)
        <Link href={{pathname: '/news/[articleSlug]-[articleId]'}} />;
      });
    });

    describe('getPathname', () => {
      it('can be called with a known pathname', () => {
        expect(getPathname({href: '/about', locale: 'en'})).toBe('/en/about');
        expect(
          getPathname({
            href: {pathname: '/about', query: {foo: 'bar'}},
            locale: 'en'
          })
        ).toBe('/en/about?foo=bar');
      });

      it('can resolve a pathname with params', () => {
        expect(
          getPathname({
            locale: 'en',
            href: {
              pathname: '/news/[articleSlug]-[articleId]',
              params: {
                articleId: 3,
                articleSlug: 'launch-party'
              },
              query: {foo: 'bar'}
            }
          })
        ).toBe('/en/news/launch-party-3?foo=bar');
      });

      it('cannot be called with an arbitrary pathname', () => {
        // @ts-expect-error -- Unknown pathname
        expect(getPathname({locale: 'en', href: '/unknown'}))
          // Works regardless
          .toBe('/en/unknown');
      });

      it('handles relative pathnames', () => {
        // @ts-expect-error -- Validation is still on
        expect(getPathname({locale: 'en', href: 'about'})).toBe('about');
      });

      it('handles UTF-8 encoded pathnames', () => {
        expect(
          getPathname({
            locale: 'ja',
            href: {
              pathname: '/news/[articleSlug]-[articleId]',
              params: {
                articleId: 3,
                articleSlug: 'launch-party'
              },
              query: {
                foo: 'こんにちは'
              }
            }
          })
        ).toBe(
          '/ja/%E3%83%8B%E3%83%A5%E3%83%BC%E3%82%B9/launch-party-3?foo=%E3%81%93%E3%82%93%E3%81%AB%E3%81%A1%E3%81%AF'
        );
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('can redirect for the default locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en');
      });

      it('can redirect with params and search params', () => {
        runInRender(() =>
          redirectFn({
            href: {
              pathname: '/news/[articleSlug]-[articleId]',
              params: {
                articleId: 3,
                articleSlug: 'launch-party'
              },
              query: {foo: 'bar'}
            },
            locale: 'en'
          })
        );
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en/news/launch-party-3?foo=bar');
      });

      it('cannot be called with an arbitrary pathname', () => {
        // @ts-expect-error -- Unknown pathname
        runInRender(() => redirectFn({href: '/unknown', locale: 'en'}));
        // Works regardless
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en/unknown');
      });

      it('forwards a redirect type', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}, RedirectType.push));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en', RedirectType.push);
      });

      it('can handle relative pathnames', () => {
        // @ts-expect-error -- Validation is still on
        runInRender(() => redirectFn({href: 'about', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('about');
      });

      it('handles UTF-8 encoded pathnames', () => {
        runInRender(() =>
          redirectFn({
            href: {
              pathname: '/news/[articleSlug]-[articleId]',
              params: {
                articleId: 3,
                articleSlug: 'launch-party'
              },
              query: {
                foo: 'こんにちは'
              }
            },
            locale: 'ja'
          })
        );
        expect(nextRedirectFn).toHaveBeenLastCalledWith(
          '/ja/%E3%83%8B%E3%83%A5%E3%83%BC%E3%82%B9/launch-party-3?foo=%E3%81%93%E3%82%93%E3%81%AB%E3%81%A1%E3%81%AF'
        );
      });
    });
  });

  // TypeScript gives up on comparing an object whose `pathname` is a union of
  // more than 25 members against one union member per pathname (see #726)
  describe('with more than 25 `pathnames`', () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      pathnames: manyPathnames
    });

    describe('Link', () => {
      it('accepts a union of pathnames that share their params', () => {
        function NavLink({pathname}: {pathname: OrgPathname}) {
          return <Link href={{pathname, params: {orgSlug: 'acme'}}}>Org</Link>;
        }
        render(<NavLink pathname="/[orgSlug]/e6" />);
        expect(screen.getByRole('link', {name: 'Org'}).getAttribute('href')).toBe('/en/acme/e6');
      });

      it('accepts a union of pathnames without params', () => {
        function NavLink({pathname}: {pathname: StaticPathname}) {
          return (
            <>
              <Link href={pathname}>String</Link>
              <Link href={{pathname, query: {foo: 'bar'}}}>Object</Link>
            </>
          );
        }
        render(<NavLink pathname="/static/e6" />);
        expect(screen.getByRole('link', {name: 'String'}).getAttribute('href')).toBe(
          '/en/static/e6'
        );
        expect(screen.getByRole('link', {name: 'Object'}).getAttribute('href')).toBe(
          '/en/static/e6?foo=bar'
        );
      });

      it('restricts invalid usage', () => {
        const pathname = '/[orgSlug]/a1' as OrgPathname;
        // @ts-expect-error -- Missing params
        <Link href={{pathname}} />;
        // @ts-expect-error -- Unknown param
        <Link href={{pathname, params: {slug: 'acme'}}} />;
        // @ts-expect-error -- Params for pathnames without params
        <Link href={{pathname: '/static/a1' as StaticPathname, params: {orgSlug: 'acme'}}} />;
      });

      // These unions are small enough for TypeScript to check each pathname,
      // therefore an error is caused by the params, not by the limit
      it('checks a few pathnames that take different params against each pathname', () => {
        const pathname = '/[orgSlug]/a1' as '/[orgSlug]/a1' | '/news/[articleSlug]-[articleId]';
        // Inline object literals are checked for excess params per pathname
        const params = {orgSlug: 'acme', articleSlug: 'launch', articleId: 3};
        <Link href={{pathname, params}} />;
        // @ts-expect-error -- Missing params for `/news/[articleSlug]-[articleId]`
        <Link href={{pathname, params: {orgSlug: 'acme'}}} />;
        // @ts-expect-error -- Missing params for `/[orgSlug]/a1`
        <Link href={{pathname, params: {articleSlug: 'launch', articleId: 3}}} />;
        // @ts-expect-error -- Pathnames with and without params
        <Link href={{pathname: '/static/a1' as '/static/a1' | '/[orgSlug]/a1'}} />;
      });

      it('checks a few pathnames that share their params', () => {
        const pathname = '/[orgSlug]/a1' as '/[orgSlug]/a1' | '/[orgSlug]/a2';
        <Link href={{pathname, params: {orgSlug: 'acme'}}} />;
        // @ts-expect-error -- Missing params
        <Link href={{pathname}} />;
        // @ts-expect-error -- Unknown param
        <Link href={{pathname, params: {slug: 'acme'}}} />;
      });

      it('accepts a union of pathnames that have the same param in different positions', () => {
        function NavLink({pathname}: {pathname: OrgLastPathname | OrgPathname}) {
          return <Link href={{pathname, params: {orgSlug: 'acme'}}}>Org</Link>;
        }
        const {rerender} = render(<NavLink pathname="/[orgSlug]/e6" />);
        expect(screen.getByRole('link', {name: 'Org'}).getAttribute('href')).toBe('/en/acme/e6');
        rerender(<NavLink pathname="/e6/[orgSlug]" />);
        expect(screen.getByRole('link', {name: 'Org'}).getAttribute('href')).toBe('/en/e6/acme');

        // @ts-expect-error -- Missing params
        <Link href={{pathname: '/e6/[orgSlug]'}} />;
        // @ts-expect-error -- Unknown param
        <Link href={{pathname: '/e6/[orgSlug]', params: {slug: 'acme'}}} />;
      });

      it('distinguishes a pathname from a longer one with an additional param', () => {
        <Link href={{pathname: '/[orgSlug]/a1', params: {orgSlug: 'acme'}}} />;
        <Link href={{pathname: '/[orgSlug]/a1/[itemId]', params: {orgSlug: 'acme', itemId: 3}}} />;
        // @ts-expect-error -- `itemId` is only known for the longer pathname
        <Link href={{pathname: '/[orgSlug]/a1', params: {orgSlug: 'acme', itemId: 3}}} />;
        // @ts-expect-error -- Missing `itemId`
        <Link href={{pathname: '/[orgSlug]/a1/[itemId]', params: {orgSlug: 'acme'}}} />;

        const pathname = '/[orgSlug]/a1' as '/[orgSlug]/a1' | '/[orgSlug]/a1/[itemId]';
        // @ts-expect-error -- Missing `itemId` for the longer pathname
        <Link href={{pathname, params: {orgSlug: 'acme'}}} />;
      });
    });

    describe('getPathname', () => {
      it('accepts a union of pathnames that share their params', () => {
        const pathname = '/[orgSlug]/e6' as OrgPathname;
        expect(getPathname({locale: 'de', href: {pathname, params: {orgSlug: 'acme'}}})).toBe(
          '/de/acme/e6'
        );
      });

      it('accepts unions of pathnames with multiple params, catch-all and optional catch-all params', () => {
        const item = '/[orgSlug]/e6/[itemId]' as ItemPathname;
        expect(
          getPathname({locale: 'en', href: {pathname: item, params: {orgSlug: 'acme', itemId: 3}}})
        ).toBe('/en/acme/e6/3');

        const docs = '/docs/e6/[...parts]' as DocsPathname;
        expect(
          getPathname({locale: 'en', href: {pathname: docs, params: {parts: ['a', 'b']}}})
        ).toBe('/en/docs/e6/a/b');

        const archive = '/archive/e6/[[...parts]]' as ArchivePathname;
        expect(getPathname({locale: 'en', href: archive})).toBe('/en/archive/e6');
        expect(getPathname({locale: 'en', href: {pathname: archive}})).toBe('/en/archive/e6');
        expect(getPathname({locale: 'en', href: {pathname: archive, params: {parts: ['a']}}})).toBe(
          '/en/archive/e6/a'
        );
      });

      it('restricts invalid params for unions of each kind', () => {
        const item = '/[orgSlug]/a1/[itemId]' as ItemPathname;
        const docs = '/docs/a1/[...parts]' as DocsPathname;
        const archive = '/archive/a1/[[...parts]]' as ArchivePathname;
        // oxlint-disable-next-line no-unused-expressions
        () => {
          // @ts-expect-error -- Missing `itemId`
          getPathname({locale: 'en', href: {pathname: item, params: {orgSlug: 'acme'}}});
          // @ts-expect-error -- Missing catch-all params
          getPathname({locale: 'en', href: {pathname: docs}});
          // @ts-expect-error -- Required catch-all can't be passed as a string
          getPathname({locale: 'en', href: docs});
          // @ts-expect-error -- Catch-all params need an array
          getPathname({locale: 'en', href: {pathname: docs, params: {parts: 'a'}}});
          // @ts-expect-error -- Optional catch-all params need an array
          getPathname({locale: 'en', href: {pathname: archive, params: {parts: 'a'}}});
        };
      });

      it('restricts invalid usage', () => {
        const pathname = '/[orgSlug]/a1' as OrgPathname;
        // oxlint-disable-next-line no-unused-expressions
        () => {
          // @ts-expect-error -- Missing params
          getPathname({locale: 'en', href: {pathname}});
          // @ts-expect-error -- Pathnames with params can't be passed as a string
          getPathname({locale: 'en', href: pathname});
        };
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('accepts a union of pathnames that share their params', () => {
        const pathname = '/[orgSlug]/e6' as OrgPathname;
        runInRender(() => redirectFn({href: {pathname, params: {orgSlug: 'acme'}}, locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en/acme/e6');
      });
    });
  });

  describe("localePrefix: 'as-needed'", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      localePrefix: 'as-needed'
    });

    describe('createNavigation', () => {
      it('errors when no `defaultLocale` is set', () => {
        expect(() => void createNavigation({localePrefix: 'as-needed'})).toThrowError(
          "`localePrefix: 'as-needed' requires a `defaultLocale`."
        );
      });
    });

    describe('Link', () => {
      it('does not render a prefix when currently on the default locale', () => {
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/about"');
      });

      it('renders a prefix when currently on a secondary locale', () => {
        mockCurrentLocale('de');
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/de/about"');
      });

      it('renders a prefix for a different locale', () => {
        const markup = renderToString(
          <Link href="/about" locale="de">
            Über uns
          </Link>
        );
        expect(markup).toContain('href="/de/about"');
      });

      it('renders a prefix when currently on a secondary locale and linking to the default locale', () => {
        mockCurrentLocale('de');
        const markup = renderToString(
          <Link href="/about" locale="en">
            About
          </Link>
        );
        expect(markup).toContain('href="/en/about"');
      });

      it('renders an object href', () => {
        render(<Link href={{pathname: '/about', query: {foo: 'bar'}}}>About</Link>);
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe(
          '/about?foo=bar'
        );
      });

      it('handles params', () => {
        render(
          <Link href="/news/launch-party-3" locale="de">
            About
          </Link>
        );
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe(
          '/de/news/launch-party-3'
        );
      });

      it('handles relative links correctly on the initial render', () => {
        const markup = renderToString(<Link href="test">Test</Link>);
        expect(markup).toContain('href="test"');
      });

      it('does not accept `params`', () => {
        <Link
          href={{
            pathname: '/news/[articleSlug]-[articleId]',
            // @ts-expect-error -- Not allowed
            params: {
              articleId: 3,
              articleSlug: 'launch-party'
            }
          }}
        />;
      });
    });

    describe('getPathname', () => {
      it('does not add a prefix for the default locale', () => {
        expect(getPathname({locale: 'en', href: '/about'})).toBe('/about');
      });

      it('adds a prefix for a secondary locale', () => {
        expect(getPathname({locale: 'de', href: '/about'})).toBe('/de/about');
      });

      it('requires a locale', () => {
        // @ts-expect-error -- Missing locale
        // oxlint-disable-next-line no-unused-expressions
        () => getPathname({href: '/about'});
      });

      it('can force a prefix for the default locale', () => {
        expect(getPathname({locale: 'en', href: '/about', forcePrefix: true})).toBe('/en/about');
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('does not add a prefix when redirecting within the default locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/');
      });

      it('adds a prefix for a secondary locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'de'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/de');
      });

      it('forwards a redirect type', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}, RedirectType.push));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/', RedirectType.push);
      });

      it('can force a prefix for the default locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en', forcePrefix: true}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en');
      });
    });
  });

  describe("localePrefix: 'always', with `prefixes`", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      domains,
      localePrefix: {
        mode: 'always',
        prefixes: {
          en: '/us/en',
          de: '/eu/de'
          // (use /ja as-is)
        }
      }
    });

    describe('Link', () => {
      it('renders a prefix during SSR', () => {
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/us/en/about"');
      });

      it('renders a prefix when currently on a secondary locale', () => {
        mockCurrentLocale('de');
        render(<Link href="/about">About</Link>);
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe('/eu/de/about');
      });
    });

    describe('getPathname', () => {
      it('adds a prefix for the default locale', () => {
        expect(getPathname({locale: 'en', href: '/about'})).toBe('/us/en/about');
      });

      it('adds a prefix for a secondary locale', () => {
        expect(getPathname({locale: 'de', href: '/about'})).toBe('/eu/de/about');
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('adds a prefix for the default locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/us/en');
      });

      it('adds a prefix for a secondary locale', () => {
        runInRender(() => redirectFn({href: '/about', locale: 'de'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/eu/de/about');
      });
    });
  });

  describe("localePrefix: 'always', with `domains`", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      domains,
      localePrefix: 'always'
    });

    describe('Link', () => {
      it('renders a prefix during SSR', () => {
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/en/about"');
      });

      it('renders a prefix eventually on the client side', () => {
        render(<Link href="/about">About</Link>);
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe('/en/about');
      });
    });

    describe('getPathname', () => {
      it('adds a prefix for the default locale without printing a warning', () => {
        const consoleSpy = vi.spyOn(console, 'error');
        expect(getPathname({locale: 'en', href: '/about'})).toBe('/en/about');
        expect(consoleSpy).not.toHaveBeenCalled();
        consoleSpy.mockRestore();
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('adds a prefix for the default locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en');
      });

      it('does not allow passing a domain', () => {
        runInRender(() =>
          redirectFn({
            href: '/',
            locale: 'en',
            // @ts-expect-error -- Domain is not allowed
            domain: 'example.com'
          })
        );
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en');
      });
    });
  });

  describe("localePrefix: 'as-needed', with `domains`", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      domains,
      localePrefix: 'as-needed'
    });

    describe('Link', () => {
      it('renders no prefix during SSR for the default locale', () => {
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/about"');
      });

      it('does not render a prefix eventually on the client side for the default locale of the given domain', () => {
        render(<Link href="/about">About</Link>);
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe('/about');
      });

      it('renders a prefix when when linking to a secondary locale on an unknown domain', () => {
        render(
          <Link href="/about" locale="de">
            Über uns
          </Link>
        );
        expect(screen.getByRole('link', {name: 'Über uns'}).getAttribute('href')).toBe('/de/about');
      });

      it('renders a prefix when currently on a secondary locale', () => {
        mockCurrentLocale('ja');
        render(<Link href="/about">About</Link>);
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe('/ja/about');
      });

      it('does not render a prefix when currently on a domain with a different default locale', () => {
        mockCurrentLocale('de');
        render(<Link href="/about">About</Link>);
        expect(screen.getByRole('link', {name: 'About'}).getAttribute('href')).toBe('/about');
      });

      it('renders a prefix when currently on a secondary locale and linking to the default locale', () => {
        mockCurrentLocale('en');
        const markup = renderToString(
          <Link href="/about" locale="de">
            About
          </Link>
        );
        expect(markup).toContain('href="/de/about"');
      });

      it('accepts search params', () => {
        render(<Link href={{pathname: '/about', query: {foo: 'bar'}}}>Test</Link>);
        expect(screen.getByRole('link', {name: 'Test'}).getAttribute('href')).toBe(
          '/about?foo=bar'
        );
      });
    });

    describe('getPathname', () => {
      it('does not add a prefix for a default locale', () => {
        expect(getPathname({locale: 'en', href: '/about'})).toBe('/about');
        expect(getPathname({locale: 'de', href: '/about'})).toBe('/about');
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('adds a prefix even for the default locale', () => {
        // There's one edge case that is not handled here: If `localePrefix:
        // 'as-needed'` is used and the user redirects from a non-default locale
        // to the default locale, no cookie will be updated and therefore the user
        // redirected back to the original locale. Typically, redirect is not used
        // for language switching though and uses the current locale of the user,
        // therefore this is currently neglected.
        runInRender(() => redirectFn({href: '/', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/');
      });

      it('adds a prefix for a secondary locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'ja'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/ja');
      });
    });
  });

  describe("localePrefix: 'as-needed', with `domains` and `pathnames`", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      domains,
      localePrefix: 'as-needed',
      pathnames
    });

    describe('getPathname', () => {
      it('keeps params with dot segments on the current origin for the default locale', () => {
        expect(
          getPathname({
            locale: 'en',
            href: {
              pathname: '/catch-all/[[...parts]]',
              params: {parts: ['..', '', 'example.com']}
            }
          })
        ).toBe('/example.com');
      });
    });

    describe('Link', () => {
      it('accepts search params', () => {
        render(<Link href={{pathname: '/about', query: {foo: 'bar'}}}>Test</Link>);
        expect(screen.getByRole('link', {name: 'Test'}).getAttribute('href')).toBe(
          '/about?foo=bar'
        );
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('accepts search params', () => {
        runInRender(() => redirectFn({href: {pathname: '/', query: {foo: 'bar'}}, locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/?foo=bar');
      });
    });
  });

  describe("localePrefix: 'never'", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      localePrefix: 'never'
    });

    describe('Link', () => {
      it('renders no prefix when currently on the default locale', () => {
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/about"');
      });

      it('renders no prefix when currently on a secondary locale', () => {
        mockCurrentLocale('de');
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/about"');
      });

      it('renders a prefix when linking to a secondary locale', () => {
        const markup = renderToString(
          <Link href="/about" locale="de">
            Über uns
          </Link>
        );
        expect(markup).toContain('href="/de/about"');
        expect(markup).toContain('hrefLang="de"');
      });

      it('renders a prefix when currently on a secondary locale and linking to the default locale', () => {
        mockCurrentLocale('de');
        const markup = renderToString(
          <Link href="/about" locale="en">
            About
          </Link>
        );
        expect(markup).toContain('href="/en/about"');
      });
    });

    describe('getPathname', () => {
      it('does not add a prefix for the default locale', () => {
        expect(getPathname({locale: 'en', href: '/unknown'})).toBe('/unknown');
      });

      it('does not add a prefix for a secondary locale', () => {
        expect(getPathname({locale: 'de', href: '/about'})).toBe('/about');
      });

      it('requires a locale', () => {
        // @ts-expect-error -- Missing locale
        // oxlint-disable-next-line no-unused-expressions
        () => getPathname({href: '/about'});
      });

      it('can force a prefix', () => {
        expect(getPathname({locale: 'en', href: '/about', forcePrefix: true})).toBe('/en/about');
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('can redirect for the default locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/');
      });

      it('forwards a redirect type', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}, RedirectType.push));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/', RedirectType.push);
      });

      it('can force a prefix', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en', forcePrefix: true}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/en');
      });
    });
  });

  describe("localePrefix: 'never', with `domains`", () => {
    const {Link, getPathname, permanentRedirect, redirect} = createNavigation({
      locales,
      defaultLocale,
      domains,
      localePrefix: 'never'
    });

    describe('Link', () => {
      it('renders no prefix during SSR', () => {
        const markup = renderToString(<Link href="/about">About</Link>);
        expect(markup).toContain('href="/about"');
      });

      it('renders a prefix when linking to a secondary locale', () => {
        const markup = renderToString(
          <Link href="/about" locale="de">
            Über uns
          </Link>
        );
        expect(markup).toContain('href="/de/about"');
        expect(markup).toContain('hrefLang="de"');
      });

      it('can link to a pathname on another domain', () => {
        const markup = renderToString(
          <Link href={{pathname: '/about', host: 'example.de'}} locale="de">
            Über uns
          </Link>
        );
        expect(markup).toContain('href="//example.de/about"');
        expect(markup).toContain('hrefLang="de"');
      });
    });

    describe('getPathname', () => {
      it('does not add a prefix for the default locale', () => {
        const originalConsoleError = console.error;
        console.error = vi.fn();
        expect(getPathname({locale: 'en', href: '/about'})).toBe('/about');
        expect(console.error).not.toHaveBeenCalled();
        console.error = originalConsoleError;
      });
    });

    describe.each([
      ['redirect', redirect, nextRedirect],
      ['permanentRedirect', permanentRedirect, nextPermanentRedirect]
    ])('%s', (_, redirectFn, nextRedirectFn) => {
      it('adds no prefix for the default locale', () => {
        runInRender(() => redirectFn({href: '/', locale: 'en'}));
        expect(nextRedirectFn).toHaveBeenLastCalledWith('/');
      });
    });
  });

  describe("localePrefix: 'as-needed', with `domains` and per-domain `localePrefix` override", () => {
    const domainsWithOverride = [
      {
        defaultLocale: 'en',
        domain: 'example.com',
        locales: ['en'],
        localePrefix: 'never'
      },
      {
        defaultLocale: 'de',
        domain: 'example.de',
        locales: ['de', 'ja'],
        localePrefix: 'always'
      }
    ] satisfies DomainsConfig<typeof locales>;

    const {getPathname} = createNavigation({
      locales,
      defaultLocale,
      domains: domainsWithOverride,
      localePrefix: 'as-needed'
    });

    describe('getPathname', () => {
      it('respects domain-level localePrefix: never for default locale', () => {
        expect(getPathname({locale: 'en', href: '/about'})).toBe('/about');
      });

      it('respects domain-level localePrefix: always for default locale', () => {
        expect(getPathname({locale: 'de', href: '/about'})).toBe('/de/about');
      });

      it('respects domain-level localePrefix: always for secondary locale', () => {
        expect(getPathname({locale: 'ja', href: '/about'})).toBe('/ja/about');
      });
    });
  });

  describe("localePrefix: 'always', with `domains` and per-domain `localePrefix` override", () => {
    const domainsWithOverride = [
      {
        defaultLocale: 'en',
        domain: 'example.com',
        locales: ['en'],
        localePrefix: 'never'
      },
      {
        defaultLocale: 'de',
        domain: 'example.de',
        locales: ['de', 'ja'],
        localePrefix: 'as-needed'
      }
    ] satisfies DomainsConfig<typeof locales>;

    const {getPathname} = createNavigation({
      locales,
      defaultLocale,
      domains: domainsWithOverride,
      localePrefix: 'always'
    });

    describe('getPathname', () => {
      it('respects domain-level localePrefix: never override', () => {
        expect(getPathname({locale: 'en', href: '/about'})).toBe('/about');
      });

      it('respects domain-level localePrefix: as-needed for default locale', () => {
        expect(getPathname({locale: 'de', href: '/about'})).toBe('/about');
      });

      it('respects domain-level localePrefix: as-needed for secondary locale', () => {
        expect(getPathname({locale: 'ja', href: '/about'})).toBe('/ja/about');
      });
    });
  });

  describe("localePrefix: 'never', with `domains` and per-domain `localePrefix` override", () => {
    const domainsWithOverride = [
      {
        defaultLocale: 'en',
        domain: 'example.com',
        locales: ['en'],
        localePrefix: 'always'
      },
      {
        defaultLocale: 'de',
        domain: 'example.de',
        locales: ['de', 'ja'],
        localePrefix: 'as-needed'
      }
    ] satisfies DomainsConfig<typeof locales>;

    const {getPathname} = createNavigation({
      locales,
      defaultLocale,
      domains: domainsWithOverride,
      localePrefix: 'never'
    });

    describe('getPathname', () => {
      it('respects domain-level localePrefix: always override', () => {
        expect(getPathname({locale: 'en', href: '/about'})).toBe('/en/about');
      });

      it('respects domain-level localePrefix: as-needed for default locale', () => {
        expect(getPathname({locale: 'de', href: '/about'})).toBe('/about');
      });

      it('respects domain-level localePrefix: as-needed for secondary locale', () => {
        expect(getPathname({locale: 'ja', href: '/about'})).toBe('/ja/about');
      });
    });
  });
});
