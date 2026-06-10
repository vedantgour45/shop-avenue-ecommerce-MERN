import { Outlet } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { useTheme } from '@/providers/ThemeProvider'
import { TOAST_OPTIONS } from '@/lib/toast'

export default function MainLayout() {
  const { theme } = useTheme()

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 pt-16">
        <Outlet />
      </main>
      <Footer />
      <Toaster {...TOAST_OPTIONS} />
    </div>
  )
}
