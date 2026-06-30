import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Hand,
  Loader,
  ImageOff,
  Eye,
  CheckCircle,
  XCircle,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useSubmodules, useLearningPages, useModules } from '@/hooks/useModules'
import { useMarkSubmoduleComplete } from '@/hooks/useProgress'
import { getModuleColor } from '@/lib/moduleColors'
import type { LearningPage, Submodule } from '@/types'
import type { ModuleColor } from '@/lib/moduleColors'

// ── Entry point ───────────────────────────────────────────────────────────────

export default function LearningViewerPage() {
  const { moduleId, submoduleId } = useParams<{ moduleId: string; submoduleId: string }>()

  const { data: modules = [] } = useModules()
  const { data: submodules = [], isLoading: subLoading } = useSubmodules(moduleId)

  const moduleIndex = modules.findIndex((m) => m.id === moduleId)
  const color = getModuleColor(moduleIndex >= 0 ? moduleIndex : 0)
  const submodule = submodules.find((s) => s.id === submoduleId)

  if (subLoading || !submodule) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 80px)' }}>
        <Loader size={32} className="text-brand-blue animate-spin" />
      </div>
    )
  }

  if (submodule.type === 'assessment') {
    const prevSubmodule = submodules.find(
      (s) => s.order_index === submodule.order_index - 1 && s.type === 'learning',
    )
    return (
      <SelfAssessmentView
        moduleId={moduleId!}
        submodule={submodule}
        prevSubmoduleId={prevSubmodule?.id}
        color={color}
      />
    )
  }

  return <LearningView moduleId={moduleId!} submodule={submodule} color={color} />
}

// ── Learning viewer ───────────────────────────────────────────────────────────

function LearningView({
  moduleId,
  submodule,
  color,
}: {
  moduleId: string
  submodule: Submodule
  color: ModuleColor
}) {
  const navigate = useNavigate()
  const { data: pages = [], isLoading } = useLearningPages(submodule.id)
  const { mutate: markComplete } = useMarkSubmoduleComplete()

  const [currentIndex, setCurrentIndex] = useState(0)
  const [transitioning, setTransitioning] = useState(false)
  const [celebrating, setCelebrating] = useState(false)

  useEffect(() => {
    setCurrentIndex(0)
  }, [submodule.id])

  const changePage = (newIndex: number) => {
    setTransitioning(true)
    setTimeout(() => {
      setCurrentIndex(newIndex)
      setTransitioning(false)
    }, 120)
  }

  const handleDone = () => {
    markComplete({ submoduleId: submodule.id, moduleId })
    setCelebrating(true)
    setTimeout(() => navigate(`/student/learn/${moduleId}`), 1600)
  }

  const currentPage = pages[currentIndex]

  return (
    <div className="flex flex-col relative" style={{ minHeight: 'calc(100vh - 80px)' }}>
      {/* Celebration overlay */}
      {celebrating && (
        <div
          className={`absolute inset-0 ${color.bg} flex flex-col items-center justify-center z-50`}
        >
          <CheckCircle2 size={72} className="text-white mb-5" />
          <h2 className="text-white text-2xl font-extrabold">Lesson Complete!</h2>
          <p className="text-white/80 text-sm mt-2">Great work! Keep going!</p>
        </div>
      )}

      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
        <button
          onClick={() => navigate(`/student/learn/${moduleId}`)}
          className="p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft size={22} className="text-gray-700" />
        </button>
        <div className="text-center">
          <p className="text-xs text-gray-400 font-medium">{submodule.title}</p>
          <p className="text-sm font-bold text-gray-700">
            {isLoading ? '…' : `${currentIndex + 1} / ${pages.length}`}
          </p>
        </div>
        {/* Progress dots (max 8) */}
        <div className="flex gap-1">
          {pages.slice(0, 8).map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-colors ${
                i === currentIndex ? color.bg : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Colored progress bar */}
      <div className="h-0.5 bg-gray-100">
        <div
          className={`h-full ${color.bar} transition-all duration-300`}
          style={{ width: pages.length > 0 ? `${((currentIndex + 1) / pages.length) * 100}%` : '0%' }}
        />
      </div>

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader size={32} className="text-brand-blue animate-spin" />
        </div>
      ) : pages.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center px-4 text-center">
          <Hand size={60} className="text-gray-200 mb-4" />
          <p className="text-gray-500 font-medium">No content yet</p>
          <p className="text-gray-400 text-sm mt-1">Signs for this section haven't been added.</p>
        </div>
      ) : (
        <>
          <div
            className={`flex-1 bg-gray-900 flex items-center justify-center transition-opacity duration-150 ${
              transitioning ? 'opacity-0' : 'opacity-100'
            }`}
          >
            {currentPage && <MediaDisplay page={currentPage} />}
          </div>

          <div className="bg-white px-6 pt-5 pb-2 text-center">
            <h2
              className={`text-4xl font-bold text-gray-800 tracking-wide transition-opacity duration-150 ${
                transitioning ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {currentPage?.word_en}
            </h2>
          </div>

          <div className="bg-white px-4 pb-4 pt-3 flex gap-3">
            <button
              onClick={() => changePage(Math.max(currentIndex - 1, 0))}
              disabled={currentIndex === 0}
              className="btn-secondary flex items-center justify-center gap-1 py-2.5 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            {currentIndex < pages.length - 1 ? (
              <button
                onClick={() => changePage(Math.min(currentIndex + 1, pages.length - 1))}
                className="btn-primary flex items-center justify-center gap-1 py-2.5"
              >
                Next
                <ChevronRight size={18} />
              </button>
            ) : (
              <button
                onClick={handleDone}
                className={`flex-1 flex items-center justify-center gap-1 py-2.5 rounded-2xl text-white font-semibold ${color.bg}`}
              >
                Done!
                <CheckCircle size={18} />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

// ── Self-assessment (ungraded practice quiz) ──────────────────────────────────

type Result = 'got' | 'missed'

function SelfAssessmentView({
  moduleId,
  submodule,
  prevSubmoduleId,
  color,
}: {
  moduleId: string
  submodule: Submodule
  prevSubmoduleId: string | undefined
  color: ModuleColor
}) {
  const navigate = useNavigate()
  const { data: cards = [], isLoading } = useLearningPages(prevSubmoduleId)

  const [idx, setIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [results, setResults] = useState<Result[]>([])
  const [done, setDone] = useState(false)
  const [transitioning, setTransitioning] = useState(false)

  const card = cards[idx]
  const gotCount = results.filter((r) => r === 'got').length

  const handleResult = (result: Result) => {
    const next = [...results, result]
    setResults(next)
    if (idx < cards.length - 1) {
      setTransitioning(true)
      setTimeout(() => {
        setIdx((i) => i + 1)
        setRevealed(false)
        setTransitioning(false)
      }, 150)
    } else {
      setDone(true)
    }
  }

  const handleRetry = () => {
    setIdx(0)
    setRevealed(false)
    setResults([])
    setDone(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: 'calc(100vh - 80px)' }}>
        <Loader size={32} className="text-brand-blue animate-spin" />
      </div>
    )
  }

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 text-center" style={{ minHeight: 'calc(100vh - 80px)' }}>
        <Hand size={60} className="text-gray-200 mb-4" />
        <p className="text-gray-500 font-medium">No cards to practice</p>
        <button onClick={() => navigate(`/student/learn/${moduleId}`)} className="btn-secondary mt-4 w-auto px-6">
          Back
        </button>
      </div>
    )
  }

  if (done) {
    const allCorrect = gotCount === cards.length
    return (
      <div className="flex flex-col items-center justify-center px-6 text-center" style={{ minHeight: 'calc(100vh - 80px)' }}>
        <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${allCorrect ? 'bg-green-100' : color.light}`}>
          {allCorrect ? (
            <CheckCircle size={48} className="text-green-500" />
          ) : (
            <RefreshCw size={44} style={{ color: color.accent }} />
          )}
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-1">Practice Complete!</h2>
        <p className="text-gray-500 text-sm mb-6">{submodule.title}</p>
        <div className="flex items-end gap-2 mb-1">
          <span className="text-5xl font-extrabold text-gray-800">{gotCount}</span>
          <span className="text-2xl text-gray-400 mb-1">/ {cards.length}</span>
        </div>
        <p className="text-sm text-gray-500 mb-2">signs you remembered</p>
        <p className="text-xs text-gray-400 bg-gray-50 rounded-xl px-4 py-2 mb-8">
          This is practice — your score isn't recorded.
        </p>
        <div className="w-full space-y-3">
          <button onClick={handleRetry} className={`w-full py-3 rounded-2xl text-white font-semibold ${color.bg}`}>
            Try Again
          </button>
          <button onClick={() => navigate(`/student/learn/${moduleId}`)} className="btn-secondary w-full py-3">
            Back to Module
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 80px)' }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
        <button onClick={() => navigate(`/student/learn/${moduleId}`)} className="p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100 transition-colors">
          <ChevronLeft size={22} className="text-gray-700" />
        </button>
        <div className="text-center">
          <p className="text-xs text-gray-400 font-medium">Practice — {submodule.title}</p>
          <p className="text-sm font-bold text-gray-700">{idx + 1} / {cards.length}</p>
        </div>
        <div className="text-sm font-semibold text-green-600">{gotCount} ✓</div>
      </div>

      {/* Progress bar */}
      <div className="h-0.5 bg-gray-100">
        <div className={`h-full ${color.bar} transition-all duration-300`} style={{ width: `${((idx + 1) / cards.length) * 100}%` }} />
      </div>

      <div className="flex-1 flex flex-col">
        {!revealed ? (
          <div className={`flex-1 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-150 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-widest mb-6">
              How do you sign this?
            </p>
            <div className="w-full bg-gray-50 rounded-3xl py-12 px-6 mb-8 shadow-inner">
              <h2 className="text-5xl font-extrabold text-gray-800">{card?.word_en}</h2>
            </div>
            <button
              onClick={() => setRevealed(true)}
              className={`flex items-center gap-2 py-3 px-8 rounded-2xl text-white font-semibold ${color.bg}`}
            >
              <Eye size={18} />
              Reveal Sign
            </button>
          </div>
        ) : (
          <>
            <div className={`flex-1 bg-gray-900 flex items-center justify-center transition-opacity duration-150 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
              {card && <MediaDisplay page={card} />}
            </div>
            <div className="bg-white px-6 pt-4 pb-2 text-center">
              <h2 className="text-3xl font-bold text-gray-800">{card?.word_en}</h2>
              <p className="text-sm text-gray-400 mt-1">Did you get it right?</p>
            </div>
            <div className="bg-white px-4 pb-6 pt-3 flex gap-3">
              <button
                onClick={() => handleResult('missed')}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-red-300 bg-red-50 text-red-600 font-semibold"
              >
                <XCircle size={18} />
                Not yet
              </button>
              <button
                onClick={() => handleResult('got')}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-green-400 bg-green-50 text-green-700 font-semibold"
              >
                <CheckCircle size={18} />
                Got it!
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ── Shared media component ────────────────────────────────────────────────────

function MediaDisplay({ page }: { page: LearningPage }) {
  const [videoError, setVideoError] = useState(false)

  if (page.video_path && !videoError) {
    const { data } = supabase.storage.from('module-videos').getPublicUrl(page.video_path)
    return (
      <video
        key={page.id}
        src={data.publicUrl}
        autoPlay
        loop
        playsInline
        controls
        onError={() => setVideoError(true)}
        className="max-h-80 w-full object-contain"
      />
    )
  }

  if (page.image_path) {
    const { data } = supabase.storage.from('module-images').getPublicUrl(page.image_path)
    return (
      <img
        src={data.publicUrl}
        alt={page.word_en}
        className="max-h-80 w-full object-contain"
        onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
      />
    )
  }

  return (
    <div className="flex flex-col items-center justify-center h-64 w-full px-4 text-center">
      <div className="w-24 h-24 rounded-full bg-gray-700 flex items-center justify-center mb-4">
        <ImageOff size={36} className="text-gray-500" />
      </div>
      <p className="text-gray-400 text-sm">No media uploaded yet</p>
      <p className="text-gray-600 text-xs mt-1">Video or image will appear here</p>
    </div>
  )
}
