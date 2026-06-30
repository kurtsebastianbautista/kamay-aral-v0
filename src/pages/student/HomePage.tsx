import { BookOpen, Award, Hand, ChevronRight, Play } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useAllModulesProgress } from '@/hooks/useProgress'
import { useAllBadges, useStudentBadges } from '@/hooks/useBadges'
import { useModules } from '@/hooks/useModules'
import { getModuleColor } from '@/lib/moduleColors'

export default function StudentHomePage() {
  const profile = useAuthStore((s) => s.profile)
  const navigate = useNavigate()
  const firstName = profile?.full_name.split(' ')[0] ?? 'Estudyante'

  const { data: modules = [] } = useModules()
  const { data: progressMap = {} } = useAllModulesProgress()
  const { data: allBadges = [] } = useAllBadges()
  const { data: earnedBadgeIds = new Set<string>() } = useStudentBadges()

  const entries = Object.values(progressMap)
  const modulesStarted = entries.filter((p) => p.completed > 0).length
  const modulesCompleted = entries.filter((p) => p.total > 0 && p.completed === p.total).length
  const totalLessons = entries.reduce((sum, p) => sum + p.total, 0)
  const completedLessons = entries.reduce((sum, p) => sum + p.completed, 0)
  const overallPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  const earnedBadges = allBadges.filter((b) => earnedBadgeIds.has(b.id))

  // Find the best "continue" suggestion: first module in-progress, then first not-started
  const continueModule = modules.find((m) => {
    const p = progressMap[m.id]
    return m.isAvailable && p && p.completed > 0 && p.completed < p.total
  }) ?? modules.find((m) => m.isAvailable && !progressMap[m.id]?.completed)

  const continueIndex = continueModule ? modules.indexOf(continueModule) : -1

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Kumusta, {firstName}! 👋</h1>
        <p className="text-gray-500 text-sm mt-0.5">Ready to learn Filipino Sign Language?</p>
      </div>

      {/* Hero banner */}
      <div className="bg-brand-blue rounded-2xl p-5 text-white flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium opacity-80">
            {modulesStarted === 0 ? 'Start your FSL journey' : 'Keep it up!'}
          </p>
          <h2 className="text-lg font-bold mt-0.5">
            {modulesCompleted > 0
              ? `${modulesCompleted} module${modulesCompleted > 1 ? 's' : ''} completed!`
              : modulesStarted > 0
                ? `${overallPct}% overall progress`
                : 'Your modules await!'}
          </h2>
          {totalLessons > 0 && (
            <div className="mt-2 h-2 bg-white/30 rounded-full overflow-hidden w-40">
              <div className="h-full bg-white rounded-full transition-all" style={{ width: `${overallPct}%` }} />
            </div>
          )}
          <Link
            to="/student/learn"
            className="mt-3 inline-block bg-white text-brand-blue text-sm font-semibold px-4 py-1.5 rounded-lg hover:bg-blue-50 transition-colors"
          >
            Go to Learn
          </Link>
        </div>
        <Hand size={56} className="opacity-20 ml-2 flex-shrink-0" />
      </div>

      {/* Continue learning card */}
      {continueModule && continueIndex >= 0 && (
        <div>
          <h3 className="text-base font-semibold text-gray-800 mb-2">
            {progressMap[continueModule.id]?.completed ? 'Continue Learning' : 'Start Here'}
          </h3>
          <button
            onClick={() => navigate(`/student/learn/${continueModule.id}`)}
            className="card w-full flex items-center gap-4 text-left hover:shadow-md active:scale-[0.99] transition-all"
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${getModuleColor(continueIndex).bg}`}>
              <Play size={20} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-400">Module {continueIndex + 1}</p>
              <h4 className="text-sm font-bold text-gray-800 truncate">{continueModule.title}</h4>
              {progressMap[continueModule.id] && (
                <p className="text-xs text-gray-400 mt-0.5">
                  {progressMap[continueModule.id].completed} / {progressMap[continueModule.id].total} lessons done
                </p>
              )}
            </div>
            <ChevronRight size={18} className="text-gray-300 flex-shrink-0" />
          </button>
        </div>
      )}

      {/* Quick stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="card flex flex-col items-center py-5">
          <BookOpen size={28} className="text-brand-blue mb-2" />
          <span className="text-2xl font-bold text-gray-800">{modulesStarted}</span>
          <span className="text-xs text-gray-500 mt-0.5">Modules started</span>
        </div>
        <div className="card flex flex-col items-center py-5">
          <Award size={28} className="text-brand-gold mb-2" />
          <span className="text-2xl font-bold text-gray-800">{earnedBadgeIds.size}</span>
          <span className="text-xs text-gray-500 mt-0.5">Badges earned</span>
        </div>
      </div>

      {/* Badges section */}
      <div>
        <h3 className="text-base font-semibold text-gray-800 mb-3">Your Badges</h3>
        {earnedBadges.length === 0 ? (
          <div className="card flex flex-col items-center py-8 text-center">
            <Award size={40} className="text-gray-300 mb-2" />
            <p className="text-sm text-gray-400">Complete modules to earn badges!</p>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {earnedBadges.map((badge) => (
              <div
                key={badge.id}
                className="flex flex-col items-center gap-1 bg-white rounded-2xl shadow-sm px-4 py-3 border border-gray-100"
              >
                <span className="text-3xl">{badge.icon}</span>
                <span className="text-xs font-semibold text-gray-700 text-center leading-tight" style={{ maxWidth: 64 }}>
                  {badge.title}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
