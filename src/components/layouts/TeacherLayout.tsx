import { Outlet, NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, BookOpenCheck, BarChart2, User } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/teacher/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/teacher/students', icon: Users, label: 'Students' },
  { to: '/teacher/modules', icon: BookOpenCheck, label: 'Modules' },
  { to: '/teacher/analytics', icon: BarChart2, label: 'Analytics' },
  { to: '/teacher/profile', icon: User, label: 'Profile' },
]

export default function TeacherLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 max-w-2xl mx-auto">
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="max-w-2xl mx-auto flex items-center justify-around h-16 px-1">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  isActive ? 'text-brand-blue' : 'text-gray-400 hover:text-gray-600'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
