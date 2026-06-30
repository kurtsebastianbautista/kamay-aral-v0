import { GraduationCap, Users, KeyRound, ShieldCheck, ChevronRight, Loader } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useAdminStats, useAdminTeachers } from '@/hooks/useAdmin'

export default function AdminDashboardPage() {
  const profile = useAuthStore((s) => s.profile)
  const { data: stats, isLoading } = useAdminStats()
  const { data: teachers = [] } = useAdminTeachers()

  const recentTeachers = [...teachers]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 3)

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      <div>
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Welcome, {profile?.full_name}.</p>
      </div>

      {/* System banner */}
      <div className="bg-brand-blue rounded-2xl p-5 text-white flex items-center gap-4">
        <ShieldCheck size={36} className="opacity-80 flex-shrink-0" />
        <div>
          <h2 className="font-bold text-lg">System Administrator</h2>
          <p className="text-sm opacity-70">
            Full access to teachers, students, and verification codes.
          </p>
        </div>
      </div>

      {/* Stats */}
      {isLoading ? (
        <div className="flex justify-center py-10">
          <Loader size={28} className="text-brand-blue animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={<GraduationCap size={24} className="text-brand-blue" />}
            label="Teachers"
            value={stats?.teacher_count ?? 0}
          />
          <StatCard
            icon={<Users size={24} className="text-brand-blue" />}
            label="Students"
            value={stats?.student_count ?? 0}
          />
          <StatCard
            icon={<KeyRound size={24} className="text-emerald-500" />}
            label="Active Codes"
            value={stats?.active_code_count ?? 0}
          />
          <StatCard
            icon={<KeyRound size={24} className="text-brand-gold" />}
            label="Used Codes"
            value={stats?.used_code_count ?? 0}
          />
        </div>
      )}

      {/* Quick links */}
      <div>
        <h2 className="text-base font-semibold text-gray-800 mb-3">Manage</h2>
        <div className="space-y-2">
          {[
            {
              to: '/admin/teachers',
              icon: <GraduationCap size={18} className="text-white" />,
              bg: 'bg-brand-blue',
              label: 'Teachers',
              sub: `${stats?.teacher_count ?? 0} registered`,
            },
            {
              to: '/admin/students',
              icon: <Users size={18} className="text-white" />,
              bg: 'bg-violet-500',
              label: 'All Students',
              sub: `${stats?.student_count ?? 0} total`,
            },
            {
              to: '/admin/codes',
              icon: <KeyRound size={18} className="text-white" />,
              bg: 'bg-emerald-500',
              label: 'Verification Codes',
              sub: `${stats?.active_code_count ?? 0} unused`,
            },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="card flex items-center gap-3 hover:shadow-md active:scale-[0.99] transition-all"
            >
              <div className={`w-10 h-10 ${item.bg} rounded-xl flex items-center justify-center`}>
                {item.icon}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-800">{item.label}</p>
                <p className="text-xs text-gray-400">{item.sub}</p>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </Link>
          ))}
        </div>
      </div>

      {/* Recently registered teachers */}
      {recentTeachers.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-800">Recent Teachers</h2>
            <Link to="/admin/teachers" className="text-xs text-brand-blue font-semibold">
              View all
            </Link>
          </div>
          <div className="space-y-2">
            {recentTeachers.map((t) => {
              const initials = t.full_name
                .split(' ')
                .slice(0, 2)
                .map((n) => n[0]?.toUpperCase() ?? '')
                .join('')
              return (
                <div key={t.id} className="card flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-blue flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">{initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{t.full_name}</p>
                    <p className="text-xs text-gray-400 truncate">
                      {t.school_name ?? t.email} · {t.student_count} student
                      {t.student_count !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="card flex flex-col items-center py-4 gap-1">
      {icon}
      <span className="text-2xl font-bold text-gray-800">{value}</span>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  )
}
