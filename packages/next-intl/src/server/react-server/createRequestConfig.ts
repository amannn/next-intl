import getRuntimeConfig from 'next-intl/config';
import type {
  GetRequestConfigParams,
  RequestConfig
} from './getRequestConfig.ts';

export default getRuntimeConfig as unknown as (
  params: GetRequestConfigParams
) => RequestConfig | Promise<RequestConfig>;
