import { createSlice } from '@reduxjs/toolkit'

const stored = localStorage.getItem('shopavenue-cart')
const initialState = {
  items: stored ? JSON.parse(stored) : [],
}

const persist = (items) => {
  localStorage.setItem('shopavenue-cart', JSON.stringify(items))
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const product = action.payload
      const existing = state.items.find(item => item._id === product._id)
      if (existing) {
        existing.quantity = Math.min(existing.quantity + 1, product.stock)
      } else {
        state.items.push({ ...product, quantity: 1 })
      }
      persist(state.items)
    },
    removeFromCart(state, action) {
      state.items = state.items.filter(item => item._id !== action.payload)
      persist(state.items)
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload
      const item = state.items.find(i => i._id === id)
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter(i => i._id !== id)
        } else {
          item.quantity = quantity
        }
      }
      persist(state.items)
    },
    clearCart(state) {
      state.items = []
      localStorage.removeItem('shopavenue-cart')
    },
  },
})

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions

// Selectors
export const selectCartItems = state => state.cart.items
export const selectCartCount = state => state.cart.items.reduce((sum, i) => sum + i.quantity, 0)
export const selectCartTotal = state => state.cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0)

export default cartSlice.reducer
