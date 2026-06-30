import { useState } from 'react'
import { Search, Users, Loader } from 'lucide-react'
import { useAdminStudents, type AdminStudent } from '@/hooks/useAdmin'

export default function AdminStudentsPage() {
  const { data: students = [], isLoading } = useAdminStudents()
  const [query, setQuery] = useState('')

  const teacherNames = [...new Set(students.map((s) => s.teacher_name))].sort()
  const [teacherFilter, setTeacherFilter] = useState('All')

  const filtered = students.filter((s) => {
    const matchesQuery =
      s.full_name.toLowerCase().includes(query.toLowerCase()) ||
      (s.school_id ?? '').toLowerCase().includes(query.toLowerCase()) ||
      s.teacher_name.toLowerCase().includes(query.toLowerCase())
    const matchesTeacher = teacherFilter === 'All' || s.teacher_name === teacherFilter
    return matchesQuery && matchesTeacher
  })

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div>
        <h1 className="page-title">All Students</h1>
        <p className="page-subtitle">
          {students.length > 0
            ? `${students.length} student${students.length !== 1 ? 's' : ''} across all classes`
            : 'View and manage all students.'}
        </p>
      </div>

      {students.length > 0 && (
        <>
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, ID, or teacher…"
              className="input-field pl-9"
            />
          </div>

          {/* Teacher filter chips — only shown when multiple teachers exist */}
          {teacherNames.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {['All', ...teacherNames].map((name) => (
                <button
                  key={name}
                  onClick={() => setTeacherFilter(name)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                    teacherFilter === name
                      ? 'bg-brand-blue text-white'
                      : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {isLoading ? (
        <div className="flex justify-center items-center py-16">
          <Loader size={28} className="text-brand-blue animate-spin" />
        </div>
      ) : filtered.length === 0 && (query || teacherFilter !== 'All') ? (
        <div className="card text-center py-10 text-gray-400 text-sm">
          No students match your filter.
        </div>
      ) : students.length === 0 ? (
        <div className="card flex flex-col items-center py-12 text-center">
          <Users size={44} className="text-gray-200 mb-3" />
          <p className="text-sm font-medium text-gray-500">No students yet</p>
          <p className="text-xs text-gray-400 mt-1">Students are created by their teachers.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((s) => (
            <StudentCard key={s.id} student={s} />
          ))}
        </div>
      )}
    </div>
  )
}

function StudentCard({ student }: { student: AdminStudent }) {
  const initials = student.full_name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <div className="card flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-violet-500 flex items-center justify-center flex-shrink-0">
        <span className="text-white text-sm font-bold">{initials}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-800 truncate">{student.full_name}</p>
        <p className="text-xs text-gray-400 truncate">{student.email}</p>
        {student.school_id && (
          <p className="text-xs text-gray-400">ID: {student.school_id}</p>
        )}
      </div>
      <div className="flex-shrink-0 text-right">
        <p className="text-[10px] text-gray-400 uppercase font-semibold tracking-wide">Teacher</p>
        <p className="text-xs text-gray-600 font-medium max-w-[80px] truncate text-right">
          {student.teacher_name}
        </p>
      </div>
    </div>
  )
}
