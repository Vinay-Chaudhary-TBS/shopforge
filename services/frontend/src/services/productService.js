import { productApi } from './api'

export const productService = {
  search({ q, status, categoryId, brand, page = 0, size = 20, sort = 'createdAt,desc' } = {}) {
    return productApi.get('/products', {
      params: { q, status, categoryId, brand, page, size, sort },
    })
  },

  getById(id) {
    return productApi.get(`/products/${id}`)
  },

  getBySlug(slug) {
    return productApi.get(`/products/slug/${slug}`)
  },

  create(payload) {
    return productApi.post('/products', payload)
  },

  update(id, payload) {
    return productApi.patch(`/products/${id}`, payload)
  },

  adjustStock(id, delta, reason) {
    return productApi.post(`/products/${id}/stock`, { delta, reason })
  },

  remove(id) {
    return productApi.delete(`/products/${id}`)
  },

  listReviews(id, { status, page = 0, size = 20 } = {}) {
    return productApi.get(`/products/${id}/reviews`, { params: { status, page, size } })
  },

  addReview(id, payload) {
    return productApi.post(`/products/${id}/reviews`, payload)
  },
}

export const categoryService = {
  list() {
    return productApi.get('/categories')
  },

  getById(id) {
    return productApi.get(`/categories/${id}`)
  },

  create(payload) {
    return productApi.post('/categories', payload)
  },

  update(id, payload) {
    return productApi.put(`/categories/${id}`, payload)
  },

  remove(id) {
    return productApi.delete(`/categories/${id}`)
  },
}
