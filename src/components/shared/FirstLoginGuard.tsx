import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'

interface Props {
  children: React.ReactNode
}

export default function FirstLoginGuard({ children }: Props) {
  const profile = useAuthStore((s) => s.profile)

  if (profile?.must_change_credentials) {
    return <Navigate to="/change-credentials" replace />
  }

  return <>{children}</>
}
