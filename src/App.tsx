import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { router } from '@/router'
import LoadingScreen from '@/components/shared/LoadingScreen'
import OfflineBanner from '@/components/shared/OfflineBanner'
import PWANotifications from '@/components/shared/PWANotifications'

export default function App() {
  const initialize = useAuthStore((s) => s.initialize)
  const initialized = useAuthStore((s) => s.initialized)

  useEffect(() => {
    initialize()
  }, [initialize])

  if (!initialized) return <LoadingScreen />

  return (
    <>
      <RouterProvider router={router} />
      <OfflineBanner />
      <PWANotifications />
    </>
  )
}
