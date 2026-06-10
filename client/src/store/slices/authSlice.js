import { createSlice } from '@reduxjs/toolkit'

const stored = localStorage.getItem('shopavenue-auth')
const initialState = stored ? JSON.parse(stored) : {
  user: null,
  token: null,
  isAuthenticated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { user, token } = action.payload
      state.user = user
      state.token = token
      state.isAuthenticated = true
      localStorage.setItem('shopavenue-auth', JSON.stringify({ user, token, isAuthenticated: true }))
    },
    logout(state) {
      state.user = null
      state.token = null
      state.isAuthenticated = false
      localStorage.removeItem('shopavenue-auth')
    },
    updateUser(state, action) {
      state.user = { ...state.user, ...action.payload }
      localStorage.setItem('shopavenue-auth', JSON.stringify({
        user: state.user,
        token: state.token,
        isAuthenticated: true,
      }))
    },
  },
})

export const { setCredentials, logout, updateUser } = authSlice.actions
export default authSlice.reducer
