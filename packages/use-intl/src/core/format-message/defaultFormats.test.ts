import {IntlMessageFormat} from 'intl-messageformat';
import {expect, it} from 'vite-plus/test';
import defaultFormats from './defaultFormats.ts';

it('matches the built-in formats of `intl-messageformat`', () => {
  expect(defaultFormats).toEqual(IntlMessageFormat.formats);
});
