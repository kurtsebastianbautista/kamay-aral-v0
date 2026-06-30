import { useNavigate } from 'react-router-dom'
import { Lock, ChevronRight, Loader, CheckCircle } from 'lucide-react'
import { useModules } from '@/hooks/useModules'
import { useAllModulesProgress } from '@/hooks/useProgress'
import { getModuleColor } from '@/lib/moduleColors'
import type { ModuleProgressEntry } from '@/hooks/useProgress'
import type { ModuleWithAccess } from '@/types'

export default function StudentLearnPage() {
  const { data: modules = [], isLoading, error } = useModules()
  const { data: progressMap = {} } = useAllModulesProgress()

  return (
    <div className="px-4 pt-6 pb-4">
      <div className="mb-5">
        <h1 className="page-title">Matuto</h1>
        <p className="page-subtitle">Piliin ang module na gusto mong pag-aralan.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader size={28} className="text-brand-blue animate-spin" />
        </div>
      ) : error ? (
        <div className="card text-center py-8 text-red-500 text-sm">
          Failed to load modules. Please try again.
        </div>
      ) : (
        <div className="space-y-3">
          {modules.map((module, index) => (
            <ModuleCard
              key={module.id}
              module={module}
              index={index}
              progress={progressMap[module.id]}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ModuleCard({
  module,
  index,
  progress,
}: {
  module: ModuleWithAccess
  index: number
  progress?: ModuleProgressEntry
}) {
  const navigate = useNavigate()
  const color = getModuleColor(index)
  const locked = !module.isAvailable
  const pct =
    progress && progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0
  const completed = pct === 100
  const started = pct > 0

  return (
    <button
      disabled={locked}
      onClick={() => navigate(`/student/learn/${module.id}`)}
      className={`card w-full flex items-center gap-4 text-left transition-shadow ${
        locked ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md active:scale-[0.99] cursor-pointer'
      }`}
    >
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
          locked ? 'bg-gray-100' : completed ? 'bg-green-500' : color.bg
        }`}
      >
        {locked ? (
          <Lock size={20} className="text-gray-400" />
        ) : completed ? (
          <CheckCircle size={20} className="text-white" />
        ) : (
          <span className="text-white font-extrabold text-base">{index + 1}</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400 font-medium">Module {index + 1}</p>
        <h3 className="font-semibold text-gray-800 text-sm truncate">{module.title}</h3>
        <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${completed ? 'bg-green-500' : color.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-0.5">
          {locked
            ? 'Not available yet'
            : completed
              ? 'Completed! ✓'
              : started
                ? `${pct}% complete`
                : 'Not started'}
        </p>
      </div>

      {!locked && <ChevronRight size={18} className="text-gray-300 flex-shrink-0" />}
    </button>
  )
}
