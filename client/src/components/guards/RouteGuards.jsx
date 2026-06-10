import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

export function GuestRoute({ children }) {
  const { isAuthenticated, isAdmin } = useAuth()
  const location = useLocation()
  if (isAuthenticated) {
    // Redirect to the originally-requested page, or a role-appropriate home.
    // Matching LoginPage's own target keeps the post-login redirect race-free.
    const dest = location.state?.from?.pathname || (isAdmin ? '/admin' : '/')
    return <Navigate to={dest} replace />
  }
  return children
}
