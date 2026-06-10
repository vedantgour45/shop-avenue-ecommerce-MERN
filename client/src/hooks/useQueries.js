import { useQuery } from '@tanstack/react-query'
import * as api from '@/api/services'

export const useProducts = (params) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () => api.getProducts(params).then(r => r.data),
  })

export const useProduct = (id) =>
  useQuery({
    queryKey: ['product', id],
    queryFn: () => api.getProductById(id).then(r => r.data),
    enabled: !!id,
  })

export const useCategories = () =>
  useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories().then(r => r.data),
    staleTime: 1000 * 60 * 10,
  })

export const useMyOrders = () =>
  useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.getMyOrders().then(r => r.data),
  })

export const useOrder = (id) =>
  useQuery({
    queryKey: ['order', id],
    queryFn: () => api.getOrderById(id).then(r => r.data),
    enabled: !!id,
  })

export const useAllOrders = () =>
  useQuery({
    queryKey: ['all-orders'],
    queryFn: () => api.getAllOrders().then(r => r.data),
  })

export const useUsers = (params) =>
  useQuery({
    queryKey: ['users', params],
    queryFn: () => api.getUsers(params).then(r => r.data),
  })

export const useAnalytics = () =>
  useQuery({
    queryKey: ['analytics'],
    queryFn: () => api.getAnalytics().then(r => r.data),
  })

export const useProductReviews = (id) =>
  useQuery({
    queryKey: ['reviews', id],
    queryFn: () => api.getProductReviews(id).then(r => r.data),
    enabled: !!id,
  })
