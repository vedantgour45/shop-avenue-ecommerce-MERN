import { useSelector } from 'react-redux'

export function useAuth() {
  const { user, token, isAuthenticated } = useSelector(state => state.auth)
  const isAdmin = user?.role === 'admin'
  return { user, token, isAuthenticated, isAdmin }
}
