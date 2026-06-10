import { useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { queryClient } from '@/providers/QueryProvider'
import { useAuth } from '@/hooks/useAuth'
import * as api from '@/api/services'
import { getErrorMessage } from '@/utils'
import { showSuccess, showError } from '@/lib/toast'

/**
 * Server-synced wishlist. The list lives on the user account, so it follows
 * them across devices/logins (no longer just localStorage).
 */
export function useWishlist() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => api.getWishlist().then((r) => r.data),
    enabled: isAuthenticated,
  })

  const items = data?.data || []
  const ids = new Set(items.map((i) => i._id))

  const mutation = useMutation({
    mutationFn: ({ productId, wished }) =>
      wished ? api.removeFromWishlist(productId) : api.addToWishlist(productId),
    onMutate: async ({ productId, wished }) => {
      // Optimistic update for instant heart toggle.
      await queryClient.cancelQueries({ queryKey: ['wishlist'] })
      const prev = queryClient.getQueryData(['wishlist'])
      queryClient.setQueryData(['wishlist'], (old) => {
        const list = old?.data || []
        return {
          ...(old || {}),
          data: wished ? list.filter((i) => i._id !== productId) : list,
        }
      })
      return { prev }
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(['wishlist'], ctx.prev)
      showError(getErrorMessage(err))
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  })

  const isWishlisted = (id) => ids.has(id)

  const toggle = (product) => {
    if (!isAuthenticated) {
      showError('Please sign in to save items to your wishlist')
      navigate('/login')
      return
    }
    const wished = ids.has(product._id)
    mutation.mutate({ productId: product._id, wished })
      showSuccess(wished ? 'Removed from wishlist' : 'Added to wishlist')
  }

  const remove = (productId) => {
    if (!isAuthenticated) return
    mutation.mutate({ productId, wished: true })
  }

  return { items, isWishlisted, toggle, remove, isLoading, isAuthenticated }
}
