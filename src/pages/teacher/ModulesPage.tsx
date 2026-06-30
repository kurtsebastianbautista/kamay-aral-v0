import { BookOpenCheck, ToggleLeft, ToggleRight, Loader } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useTeacherModules, useToggleModuleAccess } from '@/hooks/useModules'
import type { ModuleWithAccess } from '@/types'

export default function TeacherModulesPage() {
  const profile = useAuthStore((s) => s.profile)
  const { data: modules = [], isLoading } = useTeacherModules(profile?.id)
  const { mutate: toggleAccess, isPending } = useToggleModuleAccess(profile?.id)

  const handleToggle = (module: ModuleWithAccess) => {
    toggleAccess({ moduleId: module.id, newValue: !module.isAvailable })
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-4">
      <div>
        <h1 className="page-title">Modules</h1>
        <p className="page-subtitle">Control which modules your students can access.</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader size={28} className="text-brand-blue animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {modules.map((module, index) => (
            <div key={module.id} className="card flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  module.isAvailable ? 'bg-blue-50' : 'bg-gray-100'
                }`}
              >
                <BookOpenCheck
                  size={18}
                  className={module.isAvailable ? 'text-brand-blue' : 'text-gray-400'}
                />
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400">Module {index + 1}</p>
                <h3 className="text-sm font-semibold text-gray-800 truncate">{module.title}</h3>
                <p className={`text-xs mt-0.5 ${module.isAvailable ? 'text-green-600' : 'text-gray-400'}`}>
                  {module.isAvailable ? 'Available to students' : 'Hidden from students'}
                </p>
              </div>

              <button
                onClick={() => handleToggle(module)}
                disabled={isPending}
                className="flex-shrink-0 transition-opacity disabled:opacity-50"
                aria-label={module.isAvailable ? 'Disable module' : 'Enable module'}
              >
                {module.isAvailable ? (
                  <ToggleRight size={36} className="text-brand-blue" />
                ) : (
                  <ToggleLeft size={36} className="text-gray-300" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
