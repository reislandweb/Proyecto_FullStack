import { apiClient } from './apiClient';

export const bodyService = {
  getMyBodies: (options) => apiClient.get('/bodies/mine', options),
  createBody: (payload) => apiClient.post('/bodies', payload),
  updateBody: (id, payload) => apiClient.put(`/bodies/${id}`, payload),
  deleteBody: (id) => apiClient.delete(`/bodies/${id}`),
};