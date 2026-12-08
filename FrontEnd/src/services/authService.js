import { apiClient } from './apiClient';

export const authService = {
  getCurrentUser: (options) => apiClient.get('/auth/me', options),
  login: (credentials) => apiClient.post('/auth/login', credentials),
  register: (userData) => apiClient.post('/auth/register', userData),
  logout: () => apiClient.post('/auth/logout'),
};