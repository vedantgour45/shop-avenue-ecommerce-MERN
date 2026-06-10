import { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from '@/store/store'
import { QueryProvider } from '@/providers/QueryProvider'
import { ThemeProvider } from '@/providers/ThemeProvider'
import MainLayout from '@/layouts/MainLayout'
import { ProtectedRoute, AdminRoute, GuestRoute } from '@/components/guards/RouteGuards'
import { PageLoader } from '@/components/ui/Skeleton'

// Storefront pages
import HomePage from '@/pages/HomePage'
import ProductListingPage from '@/pages/ProductListingPage'
import ProductDetailsPage from '@/pages/ProductDetailsPage'
import CategoriesPage from '@/pages/CategoriesPage'
import CartPage from '@/pages/CartPage'
import WishlistPage from '@/pages/WishlistPage'
import CheckoutPage from '@/pages/CheckoutPage'
import OrdersPage from '@/pages/OrdersPage'
import OrderDetailPage from '@/pages/OrderDetailPage'
import ProfilePage from '@/pages/ProfilePage'
import NotFoundPage from '@/pages/NotFoundPage'

// Auth pages
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import VerifyOtpPage from '@/pages/VerifyOtpPage'

// Admin section is code-split — heavy (charts) and only used by admins.
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'))
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'))
const ProductManagement = lazy(() => import('@/pages/admin/ProductManagement'))
const CategoryManagement = lazy(() => import('@/pages/admin/CategoryManagement'))
const OrderManagement = lazy(() => import('@/pages/admin/OrderManagement'))
const UserManagement = lazy(() => import('@/pages/admin/UserManagement'))

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}

function App() {
  return (
    <Provider store={store}>
      <QueryProvider>
        <ThemeProvider>
          <div className="grain-overlay" aria-hidden="true" />
          <BrowserRouter>
            <ScrollToTop />
            <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Auth (guests only) */}
              <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
              <Route path="/verify-otp" element={<VerifyOtpPage />} />

              {/* Storefront */}
              <Route element={<MainLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductListingPage />} />
                <Route path="/products/:id" element={<ProductDetailsPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />

                {/* Requires login */}
                <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
                <Route path="/orders/:id" element={<ProtectedRoute><OrderDetailPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Admin (admins only) */}
              <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                <Route index element={<AdminDashboard />} />
                <Route path="products" element={<ProductManagement />} />
                <Route path="categories" element={<CategoryManagement />} />
                <Route path="orders" element={<OrderManagement />} />
                <Route path="users" element={<UserManagement />} />
              </Route>
            </Routes>
            </Suspense>
          </BrowserRouter>
        </ThemeProvider>
      </QueryProvider>
    </Provider>
  )
}

export default App
