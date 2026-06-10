import api from '@/api/axios'

// Auth
export const loginUser = (data) => api.post('/auth/login', data)
export const registerUser = (data) => api.post('/auth/register', data)
export const logoutUser = () => api.post('/auth/logout')
export const verifyOtp = (data) => api.post('/auth/verify', data)
export const getUsers = (params) => api.get('/auth/users', { params })

// Products
export const getProducts = (params) => api.get('/products', { params })
export const getProductById = (id) => api.get(`/products/${id}`)
export const createProduct = (formData) =>
  api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateProduct = (id, formData) =>
  api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const deleteProduct = (id) => api.delete(`/products/${id}`)

// Categories
export const getCategories = () => api.get('/categories')
export const getCategoryById = (id) => api.get(`/categories/${id}`)
export const createCategory = (formData) =>
  api.post('/categories', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const updateCategory = (id, formData) =>
  api.put(`/categories/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const deleteCategory = (id) => api.delete(`/categories/${id}`)

// Orders
export const placeOrder = (data) => api.post('/orders', data)
export const getMyOrders = () => api.get('/orders/my-orders')
export const getOrderById = (id) => api.get(`/orders/${id}`)
export const getAllOrders = () => api.get('/orders')
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, { status })

// Payment
export const createRazorpayOrder = (amount) => api.post('/payment/create-order', { amount })
export const verifyPayment = (data) => api.post('/payment/verify-payment', data)

// Analytics
export const getAnalytics = () => api.get('/analytics')

// Wishlist (server-synced)
export const getWishlist = () => api.get('/wishlist')
export const addToWishlist = (productId) => api.post(`/wishlist/${productId}`)
export const removeFromWishlist = (productId) => api.delete(`/wishlist/${productId}`)

// Reviews
export const getProductReviews = (productId) => api.get(`/products/${productId}/reviews`)
export const createReview = (productId, data) => api.post(`/products/${productId}/reviews`, data)
export const deleteReview = (productId) => api.delete(`/products/${productId}/reviews`)
