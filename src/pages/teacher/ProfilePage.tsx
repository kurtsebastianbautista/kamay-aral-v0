import { User, Mail, IdCard, School, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'

export default function TeacherProfilePage() {
  const profile = useAuthStore((s) => s.profile)
  const signOut = useAuthStore((s) => s.signOut)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      <div>
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Your account information.</p>
      </div>

      <div className="flex flex-col items-center py-4">
        <div className="w-20 h-20 bg-brand-blue rounded-full flex items-center justify-center mb-3">
          <span className="text-white text-2xl font-bold">
            {profile?.full_name.charAt(0).toUpperCase()}
          </span>
        </div>
        <h2 className="text-xl font-bold text-gray-800">{profile?.full_name}</h2>
        <span className="mt-1 text-xs bg-blue-100 text-brand-blue font-semibold px-3 py-0.5 rounded-full">
          Teacher
        </span>
      </div>

      <div className="space-y-3">
        <InfoRow icon={<User size={18} />} label="Full Name" value={profile?.full_name ?? '—'} />
        <InfoRow icon={<Mail size={18} />} label="Email" value={profile?.email ?? '—'} />
        <InfoRow icon={<IdCard size={18} />} label="Employee ID" value={profile?.school_id ?? '—'} />
        <InfoRow icon={<School size={18} />} label="School" value="—" />
      </div>

      <button
        onClick={handleSignOut}
        className="btn-secondary flex items-center justify-center gap-2 mt-4"
      >
        <LogOut size={18} />
        Sign Out
      </button>
    </div>
  )
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="card flex items-center gap-3">
      <div className="text-brand-blue">{icon}</div>
      <div>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-sm font-semibold text-gray-800">{value}</p>
      </div>
    </div>
  )
}
