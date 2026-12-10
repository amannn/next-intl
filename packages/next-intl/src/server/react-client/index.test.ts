import {describe, expect, it} from 'vite-plus/test';
import {getRequestConfig} from '../../server.react-client.ts';

describe('getRequestConfig', () => {
  it('can be called in the outer module closure', () => {
    expect(
      getRequestConfig(async ({requestLocale}) => ({
        locale: (await requestLocale) || 'en',
        messages: {hello: 'Hello'}
      }))
    );
  });

  it('cannot call the returned function', () => {
    const getConfig = getRequestConfig(async ({requestLocale}) => ({
      locale: (await requestLocale) || 'en',
      messages: {hello: 'Hello '}
    }));
    expect(() => getConfig({requestLocale: Promise.resolve('en')})).toThrow(
      '`getRequestConfig` is not supported in Client Components.'
    );
  });
});
