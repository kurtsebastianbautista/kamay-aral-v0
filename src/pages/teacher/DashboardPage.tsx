import { Users, BookOpenCheck, TrendingUp, Star, UserPlus, ChevronRight, Loader } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useTeacherStats, useTeacherStudents } from '@/hooks/useStudents'
import { useTeacherModules } from '@/hooks/useModules'

export default function TeacherDashboardPage() {
  const profile = useAuthStore((s) => s.profile)
  const navigate = useNavigate()
  const firstName = profile?.full_name.split(' ')[0] ?? 'Teacher'

  const { data: stats, isLoading: statsLoading } = useTeacherStats(profile?.id)
  const { data: students = [] } = useTeacherStudents(profile?.id)
  const { data: modules = [] } = useTeacherModules(profile?.id)

  const activeModulesCount = modules.filter((m) => m.isAvailable).length

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      {/* Greeting */}
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Welcome back, {firstName}!</p>
      </div>

      {/* Stats grid */}
      {statsLoading ? (
        <div className="flex justify-center py-10">
          <Loader size={28} className="text-brand-blue animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={<Users size={24} className="text-brand-blue" />}
            label="Students"
            value={stats?.student_count ?? students.length}
          />
          <StatCard
            icon={<BookOpenCheck size={24} className="text-brand-blue" />}
            label="Modules Active"
            value={stats?.active_modules ?? activeModulesCount}
          />
          <StatCard
            icon={<TrendingUp size={24} className="text-emerald-500" />}
            label="Students Learning"
            value={stats?.students_with_progress ?? 0}
            sub={stats?.student_count ? `of ${stats.student_count}` : undefined}
          />
          <StatCard
            icon={<Star size={24} className="text-brand-gold" />}
            label="Avg. Quiz Score"
            value={stats?.avg_quiz_score ? `${Math.round(stats.avg_quiz_score)}%` : '—'}
          />
        </div>
      )}

      {/* Quick actions */}
      <div>
        <h2 className="text-base font-semibold text-gray-800 mb-3">Quick Actions</h2>
        <div className="space-y-2">
          <button
            onClick={() => navigate('/teacher/students')}
            className="card w-full flex items-center gap-3 hover:shadow-md active:scale-[0.99] transition-all text-left"
          >
            <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center">
              <UserPlus size={18} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">Add Student</p>
              <p className="text-xs text-gray-400">Create a new student account</p>
            </div>
            <ChevronRight size={18} className="text-gray-300" />
          </button>

          <Link
            to="/teacher/modules"
            className="card flex items-center gap-3 hover:shadow-md active:scale-[0.99] transition-all"
          >
            <div className="w-10 h-10 bg-violet-500 rounded-xl flex items-center justify-center">
              <BookOpenCheck size={18} className="text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">Manage Modules</p>
              <p className="text-xs text-gray-400">
                {activeModulesCount} of {modules.length} modules enabled
              </p>
            </div>
            <ChevronRight size={18} className="text-gray-300" />
          </Link>
        </div>
      </div>

      {/* Recent students */}
      {students.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-800">Your Students</h2>
            <Link to="/teacher/students" className="text-xs text-brand-blue font-semibold">
              View all
            </Link>
          </div>
          <div className="space-y-2">
            {students.slice(0, 3).map((student) => {
              const initials = student.full_name
                .split(' ')
                .slice(0, 2)
                .map((n) => n[0]?.toUpperCase() ?? '')
                .join('')
              return (
                <div key={student.id} className="card flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-blue flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-bold">{initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{student.full_name}</p>
                    <p className="text-xs text-gray-400 truncate">{student.email}</p>
                  </div>
                </div>
              )
            })}
            {students.length > 3 && (
              <p className="text-xs text-center text-gray-400 pt-1">
                +{students.length - 3} more student{students.length - 3 > 1 ? 's' : ''}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  sub?: string
}) {
  return (
    <div className="card flex flex-col items-center py-4 gap-1">
      {icon}
      <span className="text-2xl font-bold text-gray-800">{value}</span>
      {sub && <span className="text-xs text-gray-400">{sub}</span>}
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  )
}
