import { apiClient } from './client.js';
import { encodeId } from './path.js';

export function createOrdersApi(client = apiClient) {
  return {
    list: (query = {}, options = {}) => client.get('/orders', { ...options, query }),
    get: (orderId, options) => client.get(`/orders/${encodeId(orderId)}`, options),
    // Submit cart row IDs only. The backend must check ownership, quantities and prices.
    create: ({ cartItemIds }, options) => client.post('/orders', { cartItemIds }, options),
  };
}
export const ordersApi = createOrdersApi();
