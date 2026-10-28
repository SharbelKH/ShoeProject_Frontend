import { apiClient } from './client.js';
import { encodeId } from './path.js';

export function createCartApi(client = apiClient) {
  return {
    get: (options) => client.get('/cart', options),
    addItem: ({ productId, color, quantity }, options) => client.post('/cart/items', { productId, color, quantity }, options),
    updateItem: (itemId, { color, quantity, selected }, options) => client.patch(`/cart/items/${encodeId(itemId)}`, { color, quantity, selected }, options),
    removeItem: (itemId, options) => client.delete(`/cart/items/${encodeId(itemId)}`, options),
    setSelection: (itemIds, options) => client.put('/cart/selection', { itemIds }, options),
  };
}
export const cartApi = createCartApi();
