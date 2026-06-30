import { useState, useEffect } from 'react'
import {
  Search,
  UserPlus,
  Users,
  Trash2,
  Copy,
  Check,
  X,
  RefreshCw,
  Loader,
  AlertCircle,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import {
  useTeacherStudents,
  useCreateStudent,
  useRemoveStudent,
  type TeacherStudent,
} from '@/hooks/useStudents'

// ── Password generator ────────────────────────────────────────────────────────
function generatePassword(): string {
  const upper = 'ABCDEFGHJKMNPQRSTUVWXYZ'
  const lower = 'abcdefghjkmnpqrstuvwxyz'
  const digits = '23456789'
  const all = upper + lower + digits
  const rand = (s: string) => s[Math.floor(Math.random() * s.length)]
  const chars = [rand(upper), rand(lower), rand(digits), rand(digits)]
  while (chars.length < 8) chars.push(rand(all))
  return chars.sort(() => Math.random() - 0.5).join('')
}

// ── Page ─────────────────────────────────────────────────────────────────────
export default function TeacherStudentsPage() {
  const profile = useAuthStore((s) => s.profile)
  const { data: students = [], isLoading } = useTeacherStudents(profile?.id)
  const { mutate: createStudent, isPending: creating } = useCreateStudent(profile?.id)
  const { mutate: removeStudent } = useRemoveStudent(profile?.id)

  const [query, setQuery] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [credentials, setCredentials] = useState<{ email: string; password: string } | null>(null)
  const [removeConfirm, setRemoveConfirm] = useState<TeacherStudent | null>(null)
  const [copiedAll, setCopiedAll] = useState(false)

  const filtered = students.filter(
    (s) =>
      s.full_name.toLowerCase().includes(query.toLowerCase()) ||
      (s.school_id ?? '').toLowerCase().includes(query.toLowerCase()),
  )

  const handleCreate = (form: { fullName: string; schoolId: string; email: string; password: string }) => {
    createStudent(form, {
      onSuccess: () => {
        setShowAddModal(false)
        setCredentials({ email: form.email, password: form.password })
      },
    })
  }

  const handleRemove = () => {
    if (!removeConfirm) return
    removeStudent(removeConfirm.id, { onSuccess: () => setRemoveConfirm(null) })
  }

  const handleCopyAll = (email: string, password: string) => {
    navigator.clipboard.writeText(`Email: ${email}\nPassword: ${password}`)
    setCopiedAll(true)
    setTimeout(() => setCopiedAll(false), 2000)
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">
            {students.length > 0 ? `${students.length} student${students.length > 1 ? 's' : ''} in your class` : 'Manage your class.'}
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 bg-brand-blue text-white text-sm font-semibold px-3 py-2 rounded-xl hover:bg-brand-blue-light active:scale-95 transition-all"
        >
          <UserPlus size={16} />
          Add
        </button>
      </div>

      {/* Search */}
      {students.length > 0 && (
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or school ID…"
            className="input-field pl-9"
          />
        </div>
      )}

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center items-center py-16">
          <Loader size={28} className="text-brand-blue animate-spin" />
        </div>
      ) : filtered.length === 0 && query ? (
        <div className="card text-center py-10 text-gray-400 text-sm">No results for "{query}"</div>
      ) : students.length === 0 ? (
        <div className="card flex flex-col items-center py-12 text-center">
          <Users size={44} className="text-gray-200 mb-3" />
          <p className="text-sm font-medium text-gray-500">No students yet</p>
          <p className="text-xs text-gray-400 mt-1">Tap the Add button to create a student account.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((student) => (
            <StudentCard key={student.id} student={student} onRemove={() => setRemoveConfirm(student)} />
          ))}
        </div>
      )}

      {/* Add Student Modal */}
      {showAddModal && (
        <AddStudentModal
          onSubmit={handleCreate}
          onClose={() => setShowAddModal(false)}
          isLoading={creating}
        />
      )}

      {/* Credentials Modal */}
      {credentials && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-end">
          <div className="bg-white w-full max-w-lg mx-auto rounded-t-3xl px-6 pt-6 pb-10 space-y-4">
            <div className="flex items-center gap-2 text-green-600">
              <Check size={20} className="bg-green-100 rounded-full p-0.5" />
              <h2 className="text-base font-bold">Student account created!</h2>
            </div>
            <p className="text-sm text-gray-500">
              Share these credentials with the student or their parent. The student will be asked to
              change their password on first login.
            </p>
            <CredentialRow label="Email" value={credentials.email} />
            <CredentialRow label="Password" value={credentials.password} />
            <button
              onClick={() => handleCopyAll(credentials.email, credentials.password)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-brand-blue text-brand-blue font-semibold"
            >
              {copiedAll ? <Check size={16} /> : <Copy size={16} />}
              {copiedAll ? 'Copied!' : 'Copy Both'}
            </button>
            <button
              onClick={() => { setCredentials(null); setCopiedAll(false) }}
              className="btn-secondary w-full py-3"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Remove Confirmation */}
      {removeConfirm && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-end">
          <div className="bg-white w-full max-w-lg mx-auto rounded-t-3xl px-6 pt-6 pb-10 space-y-4">
            <div className="flex items-center gap-2 text-red-600">
              <AlertCircle size={20} />
              <h2 className="text-base font-bold">Remove Student?</h2>
            </div>
            <p className="text-sm text-gray-500">
              <strong>{removeConfirm.full_name}</strong> will be removed from your class. Their
              account will not be deleted.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setRemoveConfirm(null)} className="btn-secondary flex-1 py-3">
                Cancel
              </button>
              <button
                onClick={handleRemove}
                className="flex-1 py-3 rounded-2xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Student card ──────────────────────────────────────────────────────────────
function StudentCard({
  student,
  onRemove,
}: {
  student: TeacherStudent
  onRemove: () => void
}) {
  const initials = student.full_name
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
        <p className="text-sm font-semibold text-gray-800 truncate">{student.full_name}</p>
        <p className="text-xs text-gray-400 truncate">{student.email}</p>
        {student.school_id && (
          <p className="text-xs text-gray-400">ID: {student.school_id}</p>
        )}
      </div>
      <button
        onClick={onRemove}
        className="p-2 rounded-xl text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors flex-shrink-0"
        aria-label="Remove student"
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}

// ── Add student modal ─────────────────────────────────────────────────────────
function AddStudentModal({
  onSubmit,
  onClose,
  isLoading,
}: {
  onSubmit: (form: { fullName: string; schoolId: string; email: string; password: string }) => void
  onClose: () => void
  isLoading: boolean
}) {
  const [fullName, setFullName] = useState('')
  const [schoolId, setSchoolId] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState(generatePassword)
  const [error, setError] = useState('')

  const regen = () => setPassword(generatePassword())

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!fullName.trim()) { setError('Full name is required.'); return }
    if (!email.trim()) { setError('Email is required.'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return }
    onSubmit({ fullName: fullName.trim(), schoolId: schoolId.trim(), email: email.trim(), password })
  }

  return (
    <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center px-4">
      <div className="bg-white w-full max-w-md rounded-3xl px-6 pt-6 pb-8 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-gray-800">Add Student</h2>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-gray-100">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">
              Full Name <span className="text-brand-red">*</span>
            </label>
            <input
              className="input-field"
              placeholder="e.g. Juan Dela Cruz"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">
              School ID <span className="text-gray-400">(optional)</span>
            </label>
            <input
              className="input-field"
              placeholder="e.g. 2024-001"
              value={schoolId}
              onChange={(e) => setSchoolId(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">
              Email <span className="text-brand-red">*</span>
            </label>
            <input
              type="email"
              className="input-field"
              placeholder="student@school.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 mb-1">
              Initial Password{' '}
              <span className="text-gray-400">(student changes on first login)</span>
            </label>
            <div className="flex gap-2">
              <input
                className="input-field font-mono flex-1"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={regen}
                className="p-3 rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors"
                title="Regenerate password"
              >
                <RefreshCw size={16} className="text-gray-500" />
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-500 text-sm">
              <AlertCircle size={14} />
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3" disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1 py-3 flex items-center justify-center gap-2" disabled={isLoading}>
              {isLoading ? <Loader size={16} className="animate-spin" /> : <UserPlus size={16} />}
              {isLoading ? 'Creating…' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Credential row ────────────────────────────────────────────────────────────
function CredentialRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(value)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <div className="bg-gray-50 rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-sm font-mono font-semibold text-gray-800">{value}</p>
      </div>
      <button onClick={copy} className="p-2 rounded-xl hover:bg-gray-200 transition-colors">
        {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} className="text-gray-400" />}
      </button>
    </div>
  )
}
