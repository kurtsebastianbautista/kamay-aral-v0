import { Outlet, NavLink } from 'react-router-dom'
import { Home, BookOpen, User } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/student/home',    icon: Home,     label: 'Home'    },
  { to: '/student/learn',   icon: BookOpen, label: 'Matuto'  },
  { to: '/student/profile', icon: User,     label: 'Profile' },
]

export default function StudentLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 max-w-lg mx-auto">
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-50 shadow-[0_-1px_8px_rgba(0,0,0,0.06)]">
        <div className="max-w-lg mx-auto flex items-center justify-around h-16 px-4">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} end className="flex-1">
              {({ isActive }) => (
                <div
                  className={`flex flex-col items-center gap-0.5 py-2 mx-1 rounded-2xl transition-all ${
                    isActive ? 'bg-blue-50' : ''
                  }`}
                >
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.5 : 1.75}
                    className={`transition-colors ${isActive ? 'text-brand-blue' : 'text-gray-400'}`}
                  />
                  <span
                    className={`text-xs font-medium transition-colors ${
                      isActive ? 'text-brand-blue' : 'text-gray-400'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
