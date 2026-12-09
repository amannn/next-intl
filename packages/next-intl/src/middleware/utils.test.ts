import {describe, expect, it} from 'vite-plus/test';
import {
  decodePathname,
  formatPathnameTemplate,
  getInternalTemplate,
  getNormalizedPathname,
  getPathnameMatch,
  getRouteParams,
  sanitizePathname
} from './utils.ts';

describe('decodePathname', () => {
  it('decodes foreign symbols', () => {
    expect(decodePathname('/ja/%E7%B4%84')).toBe('/ja/約');
  });

  it('keeps encoded percent signs', () => {
    expect(decodePathname('/a%25b')).toBe('/a%25b');
    expect(decodePathname('/%25E2%2582%25AC')).toBe('/%25E2%2582%25AC');
    expect(decodePathname('/%255C')).toBe('/%255C');
  });

  it('decodes characters that browsers percent-encode', () => {
    expect(decodePathname('/a%22%3C%3E%5E%60%7B%7Db')).toBe('/a"<>^`{}b');
    expect(decodePathname('/%C3%BC%E7%B4%84%F0%9F%98%80')).toBe('/ü約😀');
  });

  it('keeps sequences with mixed-case hex digits', () => {
    expect(decodePathname('/%E7%B4%8a')).toBe('/%E7%B4%8a');
    expect(decodePathname('/%C3%bc')).toBe('/%C3%bc');
  });

  it('keeps other percent-encodings', () => {
    expect(decodePathname('/%61%09%0A%0D%20%5C%2F%3F%7C%7E')).toBe(
      '/%61%09%0A%0D%20%5C%2F%3F%7C%7E'
    );
    expect(decodePathname('/%e7%b4%84')).toBe('/%e7%b4%84');
  });

  it('throws for malformed pathnames', () => {
    expect(() => decodePathname('/%')).toThrow();
    expect(() => decodePathname('/%E7%B4')).toThrow();
  });
});

describe('sanitizePathname', () => {
  it('leaves normal pathnames unchanged', () => {
    expect(sanitizePathname('/en/about')).toBe('/en/about');
    expect(sanitizePathname('/ja/%E7%B4%84')).toBe('/ja/%E7%B4%84');
    expect(sanitizePathname('/')).toBe('/');
  });

  it('encodes backslashes to prevent scheme-relative redirect via \\host', () => {
    expect(sanitizePathname('/en/\\example.org')).toBe('/en/%5Cexample.org');
    expect(sanitizePathname('/en/%5Cexample.org')).toBe('/en/%5Cexample.org');
  });

  it('collapses consecutive slashes to prevent scheme-relative redirect via //host', () => {
    expect(sanitizePathname('/en////example.org')).toBe('/en/example.org');
    expect(sanitizePathname('//example.org')).toBe('/example.org');
  });

  it('strips TAB (U+0009) to prevent //host collapse', () => {
    expect(sanitizePathname('/en/\t/example.org')).toBe('/en/example.org');
    expect(sanitizePathname('\t//example.org')).toBe('/example.org');
  });

  it('strips LF (U+000A)', () => {
    expect(sanitizePathname('/en/\n/example.org')).toBe('/en/example.org');
  });

  it('strips CR (U+000D)', () => {
    expect(sanitizePathname('/en/\r/example.org')).toBe('/en/example.org');
  });

  it('strips multiple whitespace characters in combination', () => {
    expect(sanitizePathname('/en/\t\r\n/example.org')).toBe('/en/example.org');
  });

  it('applies replacements in the correct order: backslash before slash collapse', () => {
    expect(sanitizePathname('/en\\/example.org')).toBe('/en%5C/example.org');
  });
});

describe('getNormalizedPathname', () => {
  it('should return the normalized pathname', () => {
    function getResult(pathname: string) {
      return getNormalizedPathname(pathname, ['en', 'de'], {mode: 'always'});
    }

    expect(getResult('/en/about')).toBe('/about');
    expect(getResult('/en/energy')).toBe('/energy');
    expect(getResult('/energy')).toBe('/energy');
    expect(getResult('/de/about')).toBe('/about');
    expect(getResult('/about')).toBe('/about');
    expect(getResult('/')).toBe('/');
    expect(getResult('/es')).toBe('/es');
  });
});

describe('getRouteParams', () => {
  it('returns undefined for non-matching paths', () => {
    expect(getRouteParams('/users/[userId]-[userName]', '/posts/42')).toBeUndefined();
    expect(getRouteParams('/users/[userId]', '/posts/42')).toBeUndefined();
    expect(
      getRouteParams('/users/[userId]/posts/[postId]', '/users/23/comments/42')
    ).toBeUndefined();
  });

  it('returns an object with parameters for matching paths', () => {
    expect(getRouteParams('/users/[userId]-[userName]', '/users/23-jane')).toEqual({
      userId: '23',
      userName: 'jane'
    });
    expect(getRouteParams('/users/[userId]', '/users/23')).toEqual({
      userId: '23'
    });
    expect(getRouteParams('/users/[userId]/posts/[postId]', '/users/23/posts/42')).toEqual({
      userId: '23',
      postId: '42'
    });
  });

  it('assigns values of a segment with several params next to other params', () => {
    expect(getRouteParams('/[category]/v[major]-[minor]/[...rest]', '/shoes/v1-2/a/b')).toEqual({
      category: 'shoes',
      major: '1',
      minor: '2',
      '...rest': 'a/b'
    });
  });

  it('handles special characters in parameter values', () => {
    expect(getRouteParams('/users/[userId]', '/users/23%20jane')).toEqual({
      userId: '23%20jane'
    });
    expect(getRouteParams('/users/[userId]', '/users/23%2F42')).toEqual({
      userId: '23%2F42'
    });
  });

  it('handles arrays', () => {
    expect(getRouteParams('/categories/[...categories]', '/categories/clothing/t-shirts')).toEqual({
      '...categories': 'clothing/t-shirts'
    });
    expect(
      getRouteParams('/categories/[[...categories]]', '/categories/clothing/t-shirts')
    ).toEqual({
      '...categories': 'clothing/t-shirts'
    });
  });

  it('does not partially match similar optional catch-all segments', () => {
    expect(getRouteParams('/stoc/[[...slug]]', '/stock')).toBeUndefined();
    expect(getRouteParams('/stoc/[[...slug]]', '/stock/truck')).toBeUndefined();
  });
});

describe('formatPathname', () => {
  it('returns the template if no params are provided', () => {
    expect(formatPathnameTemplate('/users')).toBe('/users');
    expect(formatPathnameTemplate('/users/[userId]-[userName]')).toBe('/users/[userId]-[userName]');
    expect(formatPathnameTemplate('/users/[userId]/posts/[postId]')).toBe(
      '/users/[userId]/posts/[postId]'
    );
  });

  it('replaces parameter placeholders with values', () => {
    expect(
      formatPathnameTemplate('/users/[userId]-[userName]', {
        userId: '23',
        userName: 'jane'
      })
    ).toBe('/users/23-jane');
    expect(formatPathnameTemplate('/users/[userId]', {userId: '23'})).toBe('/users/23');
    expect(
      formatPathnameTemplate('/users/[userId]/posts/[postId]', {
        userId: '23',
        postId: '42'
      })
    ).toBe('/users/23/posts/42');
  });

  it('ignores extra parameters', () => {
    expect(
      formatPathnameTemplate('/users/[userId]-[userName]', {
        userId: '23',
        userName: 'jane',
        extra: 'param'
      })
    ).toBe('/users/23-jane');
    expect(formatPathnameTemplate('/users/[userId]', {userId: '23', extra: 'param'})).toBe(
      '/users/23'
    );
    expect(
      formatPathnameTemplate('/users/[userId]/posts/[postId]', {
        userId: '23',
        postId: '42',
        extra: 'param'
      })
    ).toBe('/users/23/posts/42');
  });

  it('does not encode special characters in parameter values', () => {
    expect(formatPathnameTemplate('/users/[userId]', {userId: '23%20jane'})).toBe(
      '/users/23%20jane'
    );
    expect(formatPathnameTemplate('/users/[userId]', {userId: '23/42'})).toBe('/users/23/42');
  });

  it('fills optional catch-all segments', () => {
    expect(formatPathnameTemplate('/categories/[[...slug]]', {'...slug': 'a/b'})).toBe(
      '/categories/a/b'
    );
    expect(formatPathnameTemplate('/categories/[[...slug]]', {'...slug': ''})).toBe('/categories/');
  });

  it('does not substitute placeholders that come from parameter values', () => {
    expect(
      formatPathnameTemplate('/[category]/[product]/reviews/[[...page]]', {
        category: '[...page]',
        product: 'example.com',
        '...page': ''
      })
    ).toBe('/[...page]/example.com/reviews/');
  });

  it('keeps `$` patterns in parameter values literally', () => {
    expect(formatPathnameTemplate('/users/[userId]', {userId: 'a$&b'})).toBe('/users/a$&b');
    expect(formatPathnameTemplate('/users/[userId]', {userId: "$'`$1"})).toBe("/users/$'`$1");
  });
});

describe('getInternalTemplate', () => {
  const pathnames = {
    '/categories/[[...slug]]': {
      en: '/categories/[[...slug]]',
      de: '/kategorien/[[...slug]]',
      it: '/categorie/[[...slug]]'
    },
    '/internal/[id]': {
      en: '/external-en/[id]',
      de: '/external/[id]',
      it: '/external/[id]'
    }
  };

  it('works when passing no params to optional catch-all segments', () => {
    expect(getInternalTemplate(pathnames, '/kategorien', 'en')).toEqual([
      'de',
      '/categories/[[...slug]]'
    ]);
  });

  it('works when passing params to optional catch-all segments', () => {
    expect(getInternalTemplate(pathnames, '/kategorien/neu', 'en')).toEqual([
      'de',
      '/categories/[[...slug]]'
    ]);
  });

  it('prefers a template from the current locale', () => {
    expect(getInternalTemplate(pathnames, '/external/2', 'it')).toEqual(['it', '/internal/[id]']);
  });

  it('prefers a static internal pathname over an overlapping dynamic one when the dynamic route is declared first', () => {
    const pathnamesDynamicFirst = {
      '/news/[articleSlug]': {
        de: '/neuigkeiten/[articleSlug]'
      },
      '/news/just-in': {
        de: '/neuigkeiten/aktuell'
      }
    };

    expect(getInternalTemplate(pathnamesDynamicFirst, '/news/just-in', 'de')).toEqual([
      undefined,
      '/news/just-in'
    ]);
  });

  it('prefers a static internal pathname over an overlapping dynamic one when the static route is declared first', () => {
    const pathnamesStaticFirst = {
      '/news/just-in': {
        de: '/neuigkeiten/aktuell'
      },
      '/news/[articleSlug]': {
        de: '/neuigkeiten/[articleSlug]'
      }
    };

    expect(getInternalTemplate(pathnamesStaticFirst, '/news/just-in', 'de')).toEqual([
      undefined,
      '/news/just-in'
    ]);
  });
});

describe('getPathnameMatch', () => {
  it('prioritizes more specific custom prefixes for overlapping ones', () => {
    const locales = ['de', 'de-at', 'de-at-x-test'] as const;
    const localePrefix = {
      mode: 'always',
      prefixes: {
        de: '/de',
        'de-at': '/de/at',
        // Longer locale, shorter prefix
        'de-at-x-test': '/de/a'
      }
    } as const;

    expect(getPathnameMatch('/de/at/test', locales, localePrefix)).toEqual({
      locale: 'de-at',
      prefix: '/de/at',
      exact: true,
      matchedPrefix: '/de/at'
    });
  });

  it('does not confuse unrelated parts of the pathname with a locale', () => {
    expect(getPathnameMatch('/de/ats', ['de', 'de-at'], {mode: 'always'})).toEqual({
      locale: 'de',
      prefix: '/de',
      exact: true,
      matchedPrefix: '/de'
    });
  });
});
