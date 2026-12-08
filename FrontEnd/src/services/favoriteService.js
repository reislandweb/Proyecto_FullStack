import { apiClient } from './apiClient';

export const favoriteService = {
  getFavorites: (options) => apiClient.get('/favorites', options),
  addFavorite: (bodyId) => apiClient.post('/favorites', { bodyId }),
  removeFavorite: (bodyId) => apiClient.delete(`/favorites/${bodyId}`),
};