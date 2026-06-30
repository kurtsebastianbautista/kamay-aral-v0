import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'

interface FormState {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  schoolId: string
  schoolName: string
  verificationCode: string
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const initialize = useAuthStore((s) => s.initialize)

  const [form, setForm] = useState<FormState>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    schoolId: '',
    schoolName: '',
    verificationCode: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update =
    (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }))

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setLoading(true)

    const { data: isValid, error: verifyError } = await supabase.rpc('verify_teacher_code', {
      p_code: form.verificationCode,
    })

    if (verifyError || !isValid) {
      setError('Invalid or already used verification code.')
      setLoading(false)
      return
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName,
          role: 'teacher',
          must_change_credentials: false,
        },
      },
    })

    if (authError || !authData.user) {
      setError(authError?.message ?? 'Registration failed. Please try again.')
      setLoading(false)
      return
    }

    const { data: rpcResult, error: rpcError } = await supabase.rpc('register_teacher', {
      p_full_name: form.fullName,
      p_school_id: form.schoolId,
      p_school_name: form.schoolName,
      p_verification_code: form.verificationCode,
    })

    if (rpcError || (rpcResult && rpcResult.error)) {
      setError(rpcResult?.error ?? 'Failed to complete registration. Please contact your administrator.')
      setLoading(false)
      return
    }

    await initialize()
    navigate('/teacher/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 py-12">
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 px-8 py-10 w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="w-16 h-16 bg-brand-blue rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md">
            <span className="text-white text-2xl font-bold tracking-tight">KA</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Teacher Registration</h1>
          <p className="text-gray-400 text-sm mt-1">Kamay Aral</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <Field label="Full Name">
            <input
              type="text"
              value={form.fullName}
              onChange={update('fullName')}
              required
              placeholder="Juan dela Cruz"
              className="input-field"
            />
          </Field>

          <Field label="Email">
            <input
              type="email"
              value={form.email}
              onChange={update('email')}
              required
              placeholder="teacher@school.edu"
              autoComplete="email"
              className="input-field"
            />
          </Field>

          <Field label="Password">
            <input
              type="password"
              value={form.password}
              onChange={update('password')}
              required
              placeholder="Min. 8 characters"
              autoComplete="new-password"
              className="input-field"
            />
          </Field>

          <Field label="Confirm Password">
            <input
              type="password"
              value={form.confirmPassword}
              onChange={update('confirmPassword')}
              required
              placeholder="Re-enter password"
              autoComplete="new-password"
              className="input-field"
            />
          </Field>

          <Field label="Employee / School ID">
            <input
              type="text"
              value={form.schoolId}
              onChange={update('schoolId')}
              required
              placeholder="EMP-12345"
              className="input-field"
            />
          </Field>

          <Field label="School Name">
            <input
              type="text"
              value={form.schoolName}
              onChange={update('schoolName')}
              required
              placeholder="Lungsod ng Maynila Elementary School"
              className="input-field"
            />
          </Field>

          <Field label="Teacher Verification Code">
            <input
              type="text"
              value={form.verificationCode}
              onChange={update('verificationCode')}
              required
              placeholder="Code provided by your school admin"
              className="input-field"
            />
          </Field>

          <button type="submit" disabled={loading} className="btn-primary mt-2">
            {loading ? 'Creating account…' : 'Create Teacher Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 pt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-blue font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      {children}
    </div>
  )
}
