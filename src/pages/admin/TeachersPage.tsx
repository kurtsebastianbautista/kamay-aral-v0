import { useState } from 'react'
import { Search, GraduationCap, Users, Loader } from 'lucide-react'
import { useAdminTeachers, type AdminTeacher } from '@/hooks/useAdmin'

export default function AdminTeachersPage() {
  const { data: teachers = [], isLoading } = useAdminTeachers()
  const [query, setQuery] = useState('')

  const filtered = teachers.filter(
    (t) =>
      t.full_name.toLowerCase().includes(query.toLowerCase()) ||
      (t.school_name ?? '').toLowerCase().includes(query.toLowerCase()) ||
      t.email.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div>
        <h1 className="page-title">Teachers</h1>
        <p className="page-subtitle">
          {teachers.length > 0
            ? `${teachers.length} teacher${teachers.length !== 1 ? 's' : ''} registered`
            : 'All registered teachers.'}
        </p>
      </div>

      {teachers.length > 0 && (
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or school…"
            className="input-field pl-9"
          />
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center py-16">
          <Loader size={28} className="text-brand-blue animate-spin" />
        </div>
      ) : filtered.length === 0 && query ? (
        <div className="card text-center py-10 text-gray-400 text-sm">
          No results for "{query}"
        </div>
      ) : teachers.length === 0 ? (
        <div className="card flex flex-col items-center py-12 text-center">
          <GraduationCap size={44} className="text-gray-200 mb-3" />
          <p className="text-sm font-medium text-gray-500">No teachers registered yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Teachers register themselves using a verification code.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((t) => (
            <TeacherCard key={t.id} teacher={t} />
          ))}
        </div>
      )}
    </div>
  )
}

function TeacherCard({ teacher }: { teacher: AdminTeacher }) {
  const initials = teacher.full_name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className="card flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-brand-blue flex items-center justify-center flex-shrink-0">
        <span className="text-white text-sm font-bold">{initials}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 truncate">{teacher.full_name}</p>
        <p className="text-xs text-gray-400 truncate">{teacher.email}</p>
        {teacher.school_name && (
          <p className="text-xs text-gray-400 truncate">{teacher.school_name}</p>
        )}
      </div>
      <div className="flex-shrink-0 flex flex-col items-center bg-gray-50 rounded-xl px-3 py-2">
        <Users size={14} className="text-gray-400 mb-0.5" />
        <span className="text-sm font-bold text-gray-700">{teacher.student_count}</span>
        <span className="text-[10px] text-gray-400 leading-none">students</span>
      </div>
    </div>
  )
}
