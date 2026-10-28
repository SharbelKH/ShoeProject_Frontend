import { apiClient } from './client.js';

export function createProfileApi(client = apiClient) {
  return {
    get: (options) => client.get('/users/me', options),
    update: ({ username, birthday, gender }, options) => client.patch('/users/me', { username, birthday, gender }, options),
    uploadAvatar: (file, options) => {
      const form = new FormData();
      form.append('avatar', file);
      return client.put('/users/me/avatar', form, options);
    },
    removeAvatar: (options) => client.delete('/users/me/avatar', options),
  };
}
export const profileApi = createProfileApi();
