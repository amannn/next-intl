import {createContext} from 'react';
import type {Formatters, IntlCache} from '../core/formatters.ts';
import type {InitializedIntlConfig} from '../core/IntlConfig.ts';

export type IntlContextValue = InitializedIntlConfig & {
  formatters: Formatters;
  cache: IntlCache;
};

const IntlContext = createContext<IntlContextValue | undefined>(undefined);

export default IntlContext;
