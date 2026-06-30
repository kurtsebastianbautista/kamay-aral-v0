import { User, Mail, IdCard, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { useAllBadges, useStudentBadges } from '@/hooks/useBadges'

export default function StudentProfilePage() {
  const profile = useAuthStore((s) => s.profile)
  const signOut = useAuthStore((s) => s.signOut)
  const navigate = useNavigate()

  const { data: allBadges = [] } = useAllBadges()
  const { data: earnedBadgeIds = new Set<string>() } = useStudentBadges()

  // Separate module badges from Grand Master
  const moduleBadges = allBadges.filter((b) => b.module_id !== null)
  const grandMaster = allBadges.find((b) => b.module_id === null)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      <div className="mb-2">
        <h1 className="page-title">Profile</h1>
        <p className="page-subtitle">Your account information.</p>
      </div>

      {/* Avatar */}
      <div className="flex flex-col items-center py-4">
        <div className="w-20 h-20 bg-brand-blue rounded-full flex items-center justify-center mb-3">
          <span className="text-white text-2xl font-bold">
            {profile?.full_name.charAt(0).toUpperCase()}
          </span>
        </div>
        <h2 className="text-xl font-bold text-gray-800">{profile?.full_name}</h2>
        <span className="mt-1 text-xs bg-blue-100 text-brand-blue font-semibold px-3 py-0.5 rounded-full capitalize">
          {profile?.role}
        </span>
      </div>

      {/* Info cards */}
      <div className="space-y-3">
        <InfoRow icon={<User size={18} />} label="Full Name" value={profile?.full_name ?? '—'} />
        <InfoRow icon={<Mail size={18} />} label="Email" value={profile?.email ?? '—'} />
        <InfoRow
          icon={<IdCard size={18} />}
          label="School ID"
          value={profile?.school_id ?? '—'}
        />
      </div>

      {/* Badge showcase */}
      <div>
        <h3 className="text-base font-semibold text-gray-800 mb-1">Badges</h3>
        <p className="text-xs text-gray-400 mb-3">
          {earnedBadgeIds.size} / {allBadges.length} earned
        </p>

        {/* Module badges: 5-column grid */}
        <div className="grid grid-cols-5 gap-2 mb-3">
          {moduleBadges.map((badge) => {
            const earned = earnedBadgeIds.has(badge.id)
            return (
              <div
                key={badge.id}
                title={badge.title}
                className={`flex flex-col items-center gap-1 rounded-2xl py-3 px-1 border transition-all ${
                  earned
                    ? 'bg-white border-yellow-200 shadow-sm'
                    : 'bg-gray-50 border-gray-100 opacity-40'
                }`}
              >
                <span className={`text-2xl ${earned ? '' : 'grayscale'}`}>{badge.icon}</span>
                <span className="text-[9px] font-semibold text-gray-600 text-center leading-tight line-clamp-2">
                  {badge.title}
                </span>
              </div>
            )
          })}
        </div>

        {/* Grand Master badge */}
        {grandMaster && (
          <div
            className={`flex items-center gap-4 rounded-2xl p-4 border transition-all ${
              earnedBadgeIds.has(grandMaster.id)
                ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-300 shadow-sm'
                : 'bg-gray-50 border-gray-100 opacity-40'
            }`}
          >
            <span className="text-4xl">{grandMaster.icon}</span>
            <div>
              <p className="text-sm font-bold text-gray-800">{grandMaster.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{grandMaster.description}</p>
            </div>
          </div>
        )}
      </div>

      {/* Sign out */}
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
