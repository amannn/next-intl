import {NextIntlClientProvider} from 'next-intl';
import {renderToString} from 'react-dom/server';
import {expect, it} from 'vite-plus/test';
import Counter from './Counter';

it('renders', () => {
  expect(
    renderToString(
      <NextIntlClientProvider locale="en" timeZone="UTC">
        <Counter />
      </NextIntlClientProvider>
    )
  ).toMatchInlineSnapshot(`"<p>Count: 1,000</p><button>Increment</button>"`);
});
