import { toast as hotToast } from 'react-hot-toast'

export const TOAST_POSITION = 'bottom-right'

export const TOAST_OPTIONS = {
  position: TOAST_POSITION,
  duration: 3000,
  style: {
    borderRadius: '10px',
    padding: '12px 16px',
    fontSize: '14px',
    fontWeight: 500,
    maxWidth: '420px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
  },
  success: {
    iconTheme: {
      primary: '#16a34a',
      secondary: '#fff',
    },
    style: {
      background: '#f0fdf4',
      color: '#166534',
      border: '1px solid #bbf7d0',
    },
  },
  error: {
    iconTheme: {
      primary: '#dc2626',
      secondary: '#fff',
    },
    style: {
      background: '#fef2f2',
      color: '#991b1b',
      border: '1px solid #fecaca',
    },
  },
  loading: {
    style: {
      background: '#fffbeb',
      color: '#92400e',
      border: '1px solid #fde68a',
    },
  },
}

export function showSuccess(message) {
  return hotToast.success(message, TOAST_OPTIONS)
}

export function showError(message) {
  return hotToast.error(message, TOAST_OPTIONS)
}

export function showLoading(message = 'Loading...') {
  return hotToast.loading(message, TOAST_OPTIONS)
}

export function dismissToast(toastId) {
  if (toastId) hotToast.dismiss(toastId)
  return hotToast.dismiss()
}

export default hotToast
