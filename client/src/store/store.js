import { configureStore } from '@reduxjs/toolkit'
import authReducer from './slices/authSlice'
import cartReducer from './slices/cartSlice'

// Wishlist is now server-synced (see hooks/useWishlist.js + /api/wishlist),
// so it no longer lives in Redux/localStorage.
export const store = configureStore({
  reducer: {
    auth: authReducer,
    cart: cartReducer,
  },
})
