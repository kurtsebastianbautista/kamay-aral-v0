import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import type { UserRole } from '@/types'
import LoadingScreen from './LoadingScreen'

interface Props {
  role: UserRole
  children: React.ReactNode
}

const HOME_BY_ROLE: Record<UserRole, string> = {
  student: '/student/home',
  teacher: '/teacher/dashboard',
  admin: '/admin/dashboard',
}

export default function RoleGuard({ role, children }: Props) {
  const profile = useAuthStore((s) => s.profile)
  const isLoading = useAuthStore((s) => s.isLoading)
  const initialized = useAuthStore((s) => s.initialized)

  if (!initialized || isLoading) return <LoadingScreen />
  if (!profile) return <Navigate to="/login" replace />
  if (profile.role !== role) return <Navigate to={HOME_BY_ROLE[profile.role]} replace />

  return <>{children}</>
}
