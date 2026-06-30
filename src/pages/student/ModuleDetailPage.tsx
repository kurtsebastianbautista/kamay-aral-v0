import { useNavigate, useParams } from 'react-router-dom'
import {
  ChevronLeft,
  BookOpen,
  ClipboardList,
  Trophy,
  ChevronRight,
  Loader,
  Star,
  CheckCircle2,
} from 'lucide-react'
import { useModules, useSubmodules } from '@/hooks/useModules'
import { useBestQuizScore } from '@/hooks/useQuiz'
import { useModuleProgress } from '@/hooks/useProgress'
import { getModuleColor } from '@/lib/moduleColors'
import type { Submodule } from '@/types'

export default function ModuleDetailPage() {
  const { moduleId } = useParams<{ moduleId: string }>()
  const navigate = useNavigate()

  const { data: modules = [] } = useModules()
  const { data: submodules = [], isLoading } = useSubmodules(moduleId)
  const { data: bestScore } = useBestQuizScore(moduleId)
  const { data: completedSubmodules = [] } = useModuleProgress(moduleId)

  const moduleIndex = modules.findIndex((m) => m.id === moduleId)
  const module = modules[moduleIndex]
  const color = getModuleColor(moduleIndex >= 0 ? moduleIndex : 0)

  const learningSubmodules = submodules.filter((s) => s.type === 'learning')
  const assessmentSubmodules = submodules.filter((s) => s.type === 'assessment')
  const completedSet = new Set(completedSubmodules)

  return (
    <div className="pb-4">
      {/* Colored header */}
      <div className={`${color.bg} px-4 pt-4 pb-6`}>
        <button
          onClick={() => navigate('/student/learn')}
          className="p-1.5 -ml-1.5 mb-3 rounded-lg bg-white/20 hover:bg-white/30 transition-colors"
        >
          <ChevronLeft size={22} className="text-white" />
        </button>
        <p className="text-white/70 text-xs font-medium uppercase tracking-widest mb-1">
          Module {moduleIndex >= 0 ? moduleIndex + 1 : ''}
        </p>
        <h1 className="text-xl font-bold text-white leading-tight">{module?.title ?? '…'}</h1>
        <p className="text-white/70 text-sm mt-1">
          {learningSubmodules.length} lessons · {assessmentSubmodules.length} practice
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <Loader size={28} className="text-brand-blue animate-spin" />
        </div>
      ) : (
        <div className="px-4 pt-4 space-y-3">
          {learningSubmodules.map((learning) => {
            const assessment = assessmentSubmodules.find(
              (a) => a.order_index === learning.order_index + 1,
            )
            return (
              <SubmoduleGroup
                key={learning.id}
                moduleId={moduleId!}
                learning={learning}
                assessment={assessment}
                isCompleted={completedSet.has(learning.id)}
                color={color}
              />
            )
          })}

          {/* Module Quiz card */}
          <button
            onClick={() => navigate(`/student/learn/${moduleId}/quiz`)}
            className="card w-full flex items-center gap-3 hover:shadow-md active:scale-[0.99] transition-all text-left"
          >
            <div className="w-10 h-10 bg-brand-gold rounded-xl flex items-center justify-center flex-shrink-0">
              <Trophy size={18} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-400 font-medium">Final Quiz</p>
              <h3 className="text-sm font-semibold text-gray-800">Module Quiz</h3>
              {bestScore ? (
                <p className="text-xs text-green-600 mt-0.5 flex items-center gap-1">
                  <Star size={10} className="fill-current" />
                  Best: {bestScore.score}/{bestScore.total}
                  {bestScore.passed ? ' — Passed!' : ''}
                </p>
              ) : (
                <p className="text-xs text-gray-400 mt-0.5">Test your knowledge</p>
              )}
            </div>
            <ChevronRight size={18} className="text-gray-300 flex-shrink-0" />
          </button>
        </div>
      )}
    </div>
  )
}

function SubmoduleGroup({
  moduleId,
  learning,
  assessment,
  isCompleted,
  color,
}: {
  moduleId: string
  learning: Submodule
  assessment: Submodule | undefined
  isCompleted: boolean
  color: ReturnType<typeof getModuleColor>
}) {
  const navigate = useNavigate()

  return (
    <div className="space-y-2">
      <button
        onClick={() => navigate(`/student/learn/${moduleId}/${learning.id}`)}
        className="card w-full flex items-center gap-3 hover:shadow-md active:scale-[0.99] transition-all text-left"
      >
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
            isCompleted ? 'bg-green-500' : color.bg
          }`}
        >
          {isCompleted ? (
            <CheckCircle2 size={18} className="text-white" />
          ) : (
            <BookOpen size={18} className="text-white" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <span className={`text-xs font-semibold uppercase tracking-wide ${isCompleted ? 'text-green-600' : 'text-gray-500'}`}>
            {isCompleted ? 'Completed' : 'Lesson'}
          </span>
          <h3 className="text-sm font-semibold text-gray-800 truncate">{learning.title}</h3>
          <div className="mt-1.5 h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : color.bar}`}
              style={{ width: isCompleted ? '100%' : '0%' }}
            />
          </div>
        </div>
        <ChevronRight size={18} className="text-gray-300 flex-shrink-0" />
      </button>

      {assessment && (
        <button
          onClick={() => navigate(`/student/learn/${moduleId}/${assessment.id}`)}
          className="card w-full flex items-center gap-3 hover:shadow-md active:scale-[0.99] transition-all text-left ml-4"
        >
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <ClipboardList size={18} className="text-amber-600" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-xs text-amber-600 font-semibold uppercase tracking-wide">
              Practice
            </span>
            <h3 className="text-sm font-semibold text-gray-800 truncate">{assessment.title}</h3>
            <p className="text-xs text-gray-400 mt-0.5">Ungraded — review {learning.title}</p>
          </div>
          <ChevronRight size={18} className="text-gray-300 flex-shrink-0" />
        </button>
      )}
    </div>
  )
}
