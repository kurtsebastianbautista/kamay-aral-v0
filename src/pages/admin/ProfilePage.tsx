import { User, Mail, IdCard, LogOut, ShieldCheck } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'

export default function AdminProfilePage() {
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
        <p className="page-subtitle">Your administrator account.</p>
      </div>

      <div className="flex flex-col items-center py-4">
        <div className="w-20 h-20 bg-brand-blue rounded-full flex items-center justify-center mb-3">
          <ShieldCheck size={32} className="text-white" />
        </div>
        <h2 className="text-xl font-bold text-gray-800">{profile?.full_name}</h2>
        <span className="mt-1 text-xs bg-red-100 text-brand-red font-semibold px-3 py-0.5 rounded-full">
          Admin
        </span>
      </div>

      <div className="space-y-3">
        <InfoRow icon={<User size={18} />} label="Full Name" value={profile?.full_name ?? '—'} />
        <InfoRow icon={<Mail size={18} />} label="Email" value={profile?.email ?? '—'} />
        <InfoRow icon={<IdCard size={18} />} label="School ID" value={profile?.school_id ?? '—'} />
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
