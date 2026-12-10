import {test} from 'vite-plus/test';
import SourceTransformer from './SourceTransformer.ts';

const testCode = `
  import {useExtracted} from 'next-intl';

  function Component() {
    const t = useExtracted();
    t("Hello, {name}!", {name: 'Alice'});
    t("Welcome!");
    t.rich("Hello <b>World</b>!", {b: (chunks) => <b>{chunks}</b>});
    t.markup("Click <a>here</a>", {a: (chunks) => \`<a>\${chunks}</a>\`});
    t.has("Test message");
  }

  function AnotherComponent() {
    const t = useExtracted('ui');
    t("Button label");
    t("Submit");
  }
`;

function transform(params: {sourceMap: boolean}) {
  const transformer = new SourceTransformer({
    isDevelopment: true,
    projectRoot: '/project',
    sourceMap: params.sourceMap
  });
  return transformer.transform('/project/test.tsx', testCode);
}

test('transform', async ({bench}) => {
  await bench.compare(
    bench('without source maps', () => transform({sourceMap: false})),
    bench('with source maps', () => transform({sourceMap: true}))
  );
});
