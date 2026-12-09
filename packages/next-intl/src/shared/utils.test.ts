import {beforeEach, describe, expect, it} from 'vitest';
import {
  getSortedPathnames,
  hasPathnamePrefixed,
  matchTemplate,
  matchesPathname,
  normalizeTrailingSlash,
  prefixPathname,
  unprefixPathname
} from './utils.tsx';

describe('prefixPathname', () => {
  it("doesn't add trailing slashes for the root", () => {
    expect(prefixPathname('/en', '/')).toEqual('/en');
  });

  it("doesn't add trailing slashes for search params", () => {
    expect(prefixPathname('/en', '/?foo=bar')).toEqual('/en?foo=bar');
  });

  it('localizes nested paths', () => {
    expect(prefixPathname('/en', '/nested')).toEqual('/en/nested');
  });
});

describe('hasPathnamePrefixed', () => {
  it('detects prefixed pathnames', () => {
    expect(hasPathnamePrefixed('/en', '/en')).toEqual(true);
    expect(hasPathnamePrefixed('/en', '/en/')).toEqual(true);
    expect(hasPathnamePrefixed('/en', '/en/client')).toEqual(true);
    expect(hasPathnamePrefixed('/en', '/en/client/')).toEqual(true);
    expect(hasPathnamePrefixed('/en', '/en/client/test')).toEqual(true);
  });

  it('detects non-prefixed pathnames', () => {
    expect(hasPathnamePrefixed('/en', '/')).toEqual(false);
    expect(hasPathnamePrefixed('/en', '/client')).toEqual(false);
    expect(hasPathnamePrefixed('/en', '/client/')).toEqual(false);
    expect(hasPathnamePrefixed('/en', '/client/test')).toEqual(false);
  });
});

describe('unlocalizePathname', () => {
  it('works for the root', () => {
    expect(unprefixPathname('/en', '/en')).toEqual('/');
  });

  it('works for nested pages', () => {
    expect(unprefixPathname('/en/nested', '/en')).toEqual('/nested');
  });

  it('works with sub-tags', () => {
    expect(unprefixPathname('/en-GB/nested', '/en-GB')).toEqual('/nested');
  });

  it('works for custom prefixes', () => {
    expect(unprefixPathname('/uk/nested', '/uk')).toEqual('/nested');
  });
});

describe('matchesPathname', () => {
  it('returns true for matching paths', () => {
    expect(
      matchesPathname('/users/[userId]-[userName]', '/users/23-jane')
    ).toBe(true);
    expect(
      matchesPathname(
        '/users/[userId]-[userName]-hello',
        '/users/23-jane-smith-hello'
      )
    ).toBe(true);
    expect(matchesPathname('/users/[userId]', '/users/23')).toBe(true);
    expect(
      matchesPathname('/users/[userId]/posts/[postId]', '/users/23/posts/42')
    ).toBe(true);
    expect(
      matchesPathname('/products/[...slug]', '/products/clothing/t-shirts')
    ).toBe(true);
    expect(matchesPathname('/[[...slug]]', '/products/clothing/t-shirts')).toBe(
      true
    );
    expect(matchesPathname('/products/[[...slug]]', '/products')).toBe(true);
  });

  it('returns false for non-matching paths', () => {
    expect(matchesPathname('/users/[userId]-[userName]', '/users/23')).toBe(
      false
    );
    expect(matchesPathname('/users/[userId]', '/users/23/posts')).toBe(false);
    expect(
      matchesPathname('/users/[userId]/posts/[postId]', '/users/23/posts')
    ).toBe(false);
  });

  it('returns false for paths with missing parameters', () => {
    expect(matchesPathname('/users/[userId]-[userName]', '/users/')).toBe(
      false
    );
    expect(matchesPathname('/users/[userId]', '/users/')).toBe(false);
    expect(
      matchesPathname('/users/[userId]/posts/[postId]', '/users/23/posts/')
    ).toBe(false);
  });

  it('returns false for paths with extra segments', () => {
    expect(
      matchesPathname('/users/[userId]-[userName]', '/users/23-jane/posts')
    ).toBe(false);
    expect(matchesPathname('/users/[userId]', '/users/23/posts/42')).toBe(
      false
    );
    expect(
      matchesPathname(
        '/users/[userId]/posts/[postId]',
        '/users/23/posts/42/comments'
      )
    ).toBe(false);
  });
});

describe('matchTemplate', () => {
  it('splits several params in a segment like a greedy match', () => {
    expect(matchTemplate('/p/[a]-[b]-[c]', '/p/1-2-3-4')).toEqual([
      '1-2',
      '3',
      '4'
    ]);
    expect(
      matchTemplate(
        '/users/[userId]-[userName]-hello',
        '/users/23-jane-smith-hello'
      )
    ).toEqual(['23-jane', 'smith']);
  });

  it('matches the text between several params in a segment literally', () => {
    expect(matchTemplate('/files/[name].[ext]', '/files/a.b.c')).toEqual([
      'a.b',
      'c'
    ]);
    expect(matchTemplate('/files/[name].[ext]', '/files/abc')).toBeUndefined();
  });

  it('matches several params in a segment in linear time', () => {
    const template = '/p/[year]-[month]-[day]';
    const start = performance.now();
    for (const pathname of [
      // Rejected by the regex
      '/p/' + '-'.repeat(3000) + '/x',
      // Accepted by the regex, then split
      '/p/' + '-'.repeat(3000),
      '/p/' + 'a'.repeat(3000)
    ]) {
      matchTemplate(template, pathname);
    }
    expect(performance.now() - start).toBeLessThan(1000);
  });

  it('matches static text literally', () => {
    expect(matchTemplate('/rss.xml', '/rss.xml')).toEqual([]);
    expect(matchTemplate('/rss.xml', '/rssXxml')).toBeUndefined();
    expect(matchTemplate('/files/[name].json', '/files/a.json')).toEqual(['a']);
    expect(
      matchTemplate('/files/[name].json', '/files/aXjson')
    ).toBeUndefined();
    expect(matchTemplate('/c++/[slug]', '/c++/intro')).toEqual(['intro']);
    expect(matchTemplate('/(a|b)/[slug]', '/a/intro')).toBeUndefined();
    expect(matchTemplate('/a.b]', '/aXb]')).toBeUndefined();
  });
});

describe('getSortedPathnames', () => {
  function sortKeys(keys: Array<string>) {
    return getSortedPathnames(
      Object.fromEntries(keys.map((key) => [key, key]))
    );
  }

  it('works for static routes that include the root', () => {
    expect(sortKeys(['/', '/foo', '/test'])).toEqual(['/', '/foo', '/test']);
  });

  it('should prioritize non-catch-all routes over catch-all routes', () => {
    expect(sortKeys(['/categories/[...slug]', '/categories/new'])).toEqual([
      '/categories/new',
      '/categories/[...slug]'
    ]);
  });

  it('should prioritize static routes over optional catch-all routes', () => {
    expect(sortKeys(['/categories/[[...slug]]', '/categories'])).toEqual([
      '/categories',
      '/categories/[[...slug]]'
    ]);
  });

  it('should prioritize more specific routes over dynamic routes', () => {
    expect(sortKeys(['/categories/[slug]', '/categories/new'])).toEqual([
      '/categories/new',
      '/categories/[slug]'
    ]);
  });

  it('should prioritize dynamic routes over catch-all routes', () => {
    expect(sortKeys(['/categories/[...slug]', '/categories/[slug]'])).toEqual([
      '/categories/[slug]',
      '/categories/[...slug]'
    ]);
  });

  it('should prioritize more specific nested routes over dynamic routes', () => {
    expect(
      sortKeys([
        '/articles/[category]/[articleSlug]',
        '/articles/[category]/new'
      ])
    ).toEqual([
      '/articles/[category]/new',
      '/articles/[category]/[articleSlug]'
    ]);
  });

  it('should prioritize more specific nested routes over catch-all routes', () => {
    expect(
      sortKeys([
        '/articles/[category]/[...articleSlug]',
        '/articles/[category]/new'
      ])
    ).toEqual([
      '/articles/[category]/new',
      '/articles/[category]/[...articleSlug]'
    ]);
  });
});

describe('normalizeTrailingSlash', () => {
  describe('with trailing slash enabled', () => {
    beforeEach(() => {
      process.env._next_intl_trailing_slash = 'true';
      return () => {
        delete process.env._next_intl_trailing_slash;
      };
    });

    it('should add trailing slash when pathname does not end with slash', () => {
      expect(normalizeTrailingSlash('/about')).toBe('/about/');
    });

    it('should not modify pathname when it already ends with slash', () => {
      expect(normalizeTrailingSlash('/about/')).toBe('/about/');
    });

    it('should not modify root path', () => {
      expect(normalizeTrailingSlash('/')).toBe('/');
    });

    it('should handle pathnames with multiple segments', () => {
      expect(
        normalizeTrailingSlash('/categories/development/programming/')
      ).toBe('/categories/development/programming/');
    });

    it('handles pathnames that contain a hash', () => {
      expect(normalizeTrailingSlash('/about#section')).toBe('/about/#section');
    });
  });

  describe('with trailing slash disabled', () => {
    it('should remove trailing slash when pathname ends with slash', () => {
      expect(normalizeTrailingSlash('/about/')).toBe('/about');
    });

    it('should not modify pathname when it already has no trailing slash', () => {
      expect(normalizeTrailingSlash('/about')).toBe('/about');
    });

    it('should not modify root path', () => {
      expect(normalizeTrailingSlash('/')).toBe('/');
    });

    it('should handle pathnames with multiple segments', () => {
      expect(
        normalizeTrailingSlash('/categories/development/programming/')
      ).toBe('/categories/development/programming');
    });

    it('handles pathnames that contain a hash', () => {
      expect(normalizeTrailingSlash('/about#section')).toBe('/about#section');
    });
  });
});
