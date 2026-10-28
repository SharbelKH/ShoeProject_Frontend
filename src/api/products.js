import { apiClient } from './client.js';
import { encodeId } from './path.js';

// Provisional routes; align these files with the backend contract when available.
export function createProductsApi(client = apiClient) {
  return {
    list: (query = {}, options = {}) => client.get('/products', { ...options, query }),
    get: (productId, options) => client.get(`/products/${encodeId(productId)}`, options),
  };
}
export const productsApi = createProductsApi();
