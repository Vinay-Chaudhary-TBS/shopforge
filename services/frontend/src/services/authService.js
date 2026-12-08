import api from './api'

export const authService = {
  register: (payload) => api.post('/auth/register', payload),

  login: (payload) => api.post('/auth/login', payload),

  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),

  logout: (refreshToken) =>
    api.post('/auth/logout', refreshToken ? { refreshToken } : {}),

  getMe: () => api.get('/auth/me'),

  updateProfile: (payload) => api.patch('/auth/me', payload),

  changePassword: (payload) => api.post('/auth/change-password', payload),
}
