import {DocSearch} from '@docsearch/react';
import Router from 'next/router';
import {TITLE_TEMPLATE_SUFFIX} from '@/theme.config';
import '@docsearch/css';
import './AlgoliaSearch.css';

export default function AlgoliaSearch() {
  return (
    <DocSearch
      apiKey="7c038bab58b7eb07475d5dcdfdaba88f"
      appId="4MXOXYFOUD"
      indexName="next-intl-vercel"
      navigator={{
        navigate({itemUrl}) {
          void Router.push(itemUrl);
        }
      }}
      transformItems={(items) =>
        items.map((item) => {
          const url = new URL(item.url);
          const localUrl = item.url.replace(url.origin, '');

          return {
            ...item,
            url: localUrl,

            // Remove page title from the hierarchy
            _snippetResult: {
              ...item._snippetResult,
              hierarchy: {
                ...item._snippetResult.hierarchy,
                // Algolia records can lack hierarchy levels that the types require
                lvl1: {
                  // oxlint-disable-next-line typescript/no-unnecessary-condition
                  ...item._snippetResult.hierarchy?.lvl1,
                  // oxlint-disable-next-line typescript/no-unnecessary-condition
                  value: item._snippetResult.hierarchy?.lvl1?.value?.replace(
                    TITLE_TEMPLATE_SUFFIX,
                    ''
                  )
                }
              }
            }
          };
        })
      }
    />
  );
}
