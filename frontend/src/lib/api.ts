import axios from 'axios'
import { useAuthStore } from '../stores/authStore'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),

  register: (data: {
    email: string
    password: string
    firstName: string
    lastName: string
  }) => api.post('/auth/register', data),

  getMe: () => api.get('/auth/me'),

  logout: () => api.post('/auth/logout'),

  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
}

// Products API
export const productsApi = {
  getAll: (params?: {
    page?: number
    limit?: number
    category?: string
    search?: string
    sort?: string
    order?: 'asc' | 'desc'
    minPrice?: number
    maxPrice?: number
    featured?: boolean
  }) => api.get('/products', { params }),

  getById: (id: string) => api.get(`/products/${id}`),

  getBySlug: (slug: string) => api.get(`/products/${slug}`),

  create: (data: any) => api.post('/products', data),

  update: (id: string, data: any) => api.put(`/products/${id}`, data),

  delete: (id: string) => api.delete(`/products/${id}`),
}

// Categories API
export const categoriesApi = {
  getAll: () => api.get('/categories'),

  getBySlug: (slug: string) => api.get(`/categories/${slug}`),

  create: (data: any) => api.post('/categories', data),

  update: (id: string, data: any) => api.put(`/categories/${id}`, data),

  delete: (id: string) => api.delete(`/categories/${id}`),
}

// Orders API
export const ordersApi = {
  getAll: (params?: { page?: number; limit?: number }) =>
    api.get('/orders', { params }),

  getById: (id: string) => api.get(`/orders/${id}`),

  create: (data: {
    items: Array<{
      productId: string
      quantity: number
      variant?: { size?: string; color?: string }
    }>
    shippingAddress: any
    billingAddress?: any
    shippingMethod: 'standard' | 'express'
    notes?: string
  }) => api.post('/orders', data),

  updateStatus: (id: string, status: string) =>
    api.patch(`/orders/${id}/status`, { status }),

  cancel: (id: string) => api.post(`/orders/${id}/cancel`),
}

// Users API
export const usersApi = {
  getAll: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get('/users', { params }),

  updateProfile: (data: {
    firstName?: string
    lastName?: string
    phone?: string
  }) => api.put('/users/profile', data),

  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/users/password', { currentPassword, newPassword }),

  getAddresses: () => api.get('/users/addresses'),

  addAddress: (data: any) => api.post('/users/addresses', data),

  updateAddress: (id: string, data: any) =>
    api.put(`/users/addresses/${id}`, data),

  deleteAddress: (id: string) => api.delete(`/users/addresses/${id}`),

  deleteAccount: () => api.delete('/users/account'),
}

// Cart API
export const cartApi = {
  validate: (items: Array<{
    productId: string
    quantity: number
    variant?: { size?: string; color?: string }
  }>) => api.post('/cart/validate', { items }),

  getShippingRates: (subtotal: number, destination: {
    country: string
    state?: string
    zipCode?: string
  }) => api.post('/cart/shipping-rates', { subtotal, destination }),

  calculateTax: (subtotal: number, destination: {
    state: string
    country: string
  }) => api.post('/cart/tax', { subtotal, destination }),
}

// Upload API
export const uploadApi = {
  uploadImage: (file: File) => {
    const formData = new FormData()
    formData.append('image', file)
    return api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  uploadImages: (files: File[]) => {
    const formData = new FormData()
    files.forEach((file) => formData.append('images', file))
    return api.post('/upload/images', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  deleteImage: (filename: string) => api.delete(`/upload/${filename}`),
}

export default api
