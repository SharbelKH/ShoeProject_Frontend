import { apiClient } from './client.js';

export function createAuthApi(client = apiClient) {
  return {
    login: ({ email, password }, options) => client.post('/auth/login', { email, password }, options),
    logout: (options) => client.post('/auth/logout', undefined, options),
    getSession: (options) => client.get('/auth/session', options),
  };
}
export const authApi = createAuthApi();
