import axios from 'axios'

// Auth service base (port 8081). Product uses PRODUCT_API_BASE (port 8082).
// In Vite dev, both can be relative paths routed by the proxy.
const AUTH_API_BASE = import.meta.env.VITE_AUTH_API_URL || import.meta.env.VITE_API_URL || '/api/v1'
const PRODUCT_API_BASE = import.meta.env.VITE_PRODUCT_API_URL || '/product-api/v1'

function createClient(baseURL, { withAuth = true } = {}) {
  const client = axios.create({
    baseURL,
    headers: { 'Content-Type': 'application/json' },
  })

  if (withAuth) {
    client.interceptors.request.use((config) => {
      const token = localStorage.getItem('accessToken')
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    })
  }

  client.interceptors.response.use(
    (res) => res,
    (error) => {
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Request failed'
      return Promise.reject(Object.assign(error, { friendlyMessage: message }))
    }
  )

  return client
}

export const authApi = createClient(AUTH_API_BASE, { withAuth: true })
export const productApi = createClient(PRODUCT_API_BASE, { withAuth: true })

// Default export kept for authService which imports `api`
const api = authApi

// Auto-refresh on 401 for auth API
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error)
    else prom.resolve(token)
  })
  failedQueue = []
}

authApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`
          return authApi(originalRequest)
        })
      }

      originalRequest._retry = true
      isRefreshing = true
      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) {
        isRefreshing = false
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login'
        }
        return Promise.reject(error)
      }

      try {
        const { data } = await axios.post(`${AUTH_API_BASE}/auth/refresh`, { refreshToken })
        localStorage.setItem('accessToken', data.accessToken)
        localStorage.setItem('refreshToken', data.refreshToken)
        processQueue(null, data.accessToken)
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`
        return authApi(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login'
        }
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  }
)

export default api
export { AUTH_API_BASE, PRODUCT_API_BASE }
