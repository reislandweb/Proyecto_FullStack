import { apiClient } from './apiClient';

export const catalogService = {
  getBodies: (params = {}, options) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    return apiClient.get(`/bodies${queryString ? `?${queryString}` : ''}`, options);
  },

  getBodyById: (id, options) => apiClient.get(`/bodies/${id}`, options),
};