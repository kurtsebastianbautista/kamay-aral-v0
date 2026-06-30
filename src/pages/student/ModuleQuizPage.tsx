import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Trophy, XCircle, CheckCircle, Loader, ImageOff } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAllModuleLearningPages, useSubmitQuizAttempt, buildQuizQuestions } from '@/hooks/useQuiz'
import { useModules } from '@/hooks/useModules'
import { useAwardBadge } from '@/hooks/useBadges'
import type { QuizQuestion } from '@/hooks/useQuiz'
import type { LearningPage } from '@/types'

const QUIZ_COUNT = 10
const FEEDBACK_DELAY_MS = 1200

export default function ModuleQuizPage() {
  const { moduleId } = useParams<{ moduleId: string }>()
  const navigate = useNavigate()

  const { data: modules = [] } = useModules()
  const { data: allPages = [], isLoading } = useAllModuleLearningPages(moduleId)
  const { mutate: submitAttempt } = useSubmitQuizAttempt()
  const { mutate: awardBadge } = useAwardBadge()

  const module = modules.find((m) => m.id === moduleId)

  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null)
  const [score, setScore] = useState(0)
  const [phase, setPhase] = useState<'quiz' | 'results'>('quiz')
  const [finalScore, setFinalScore] = useState(0)

  useEffect(() => {
    if (allPages.length > 0) {
      setQuestions(buildQuizQuestions(allPages, QUIZ_COUNT))
    }
  }, [allPages])

  const currentQuestion = questions[currentIdx]

  const handleAnswer = (option: string) => {
    if (feedback !== null || !currentQuestion) return

    const isCorrect = option === currentQuestion.page.word_en
    const newScore = isCorrect ? score + 1 : score

    setSelectedAnswer(option)
    setFeedback(isCorrect ? 'correct' : 'wrong')
    if (isCorrect) setScore(newScore)

    setTimeout(() => {
      setSelectedAnswer(null)
      setFeedback(null)

      if (currentIdx < questions.length - 1) {
        setCurrentIdx((i) => i + 1)
      } else {
        const passed = newScore / questions.length >= 0.7
        setFinalScore(newScore)
        setPhase('results')
        submitAttempt({ moduleId: moduleId!, score: newScore, total: questions.length })
        if (passed && moduleId) awardBadge({ moduleId })
      }
    }, FEEDBACK_DELAY_MS)
  }

  const handleRetry = () => {
    setQuestions(buildQuizQuestions(allPages, QUIZ_COUNT))
    setCurrentIdx(0)
    setSelectedAnswer(null)
    setFeedback(null)
    setScore(0)
    setFinalScore(0)
    setPhase('quiz')
  }

  if (isLoading || (questions.length === 0 && !isLoading && allPages.length > 0)) {
    return (
      <div className="flex flex-col items-center justify-center" style={{ minHeight: 'calc(100vh - 80px)' }}>
        <Loader size={32} className="text-brand-blue animate-spin" />
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 text-center" style={{ minHeight: 'calc(100vh - 80px)' }}>
        <p className="text-gray-500">No content available for this quiz yet.</p>
        <button onClick={() => navigate(`/student/learn/${moduleId}`)} className="btn-secondary mt-4 w-auto px-6">
          Back
        </button>
      </div>
    )
  }

  if (phase === 'results') {
    const passed = finalScore / questions.length >= 0.7
    const pct = Math.round((finalScore / questions.length) * 100)
    return (
      <ResultsScreen
        score={finalScore}
        total={questions.length}
        passed={passed}
        pct={pct}
        moduleTitle={module?.title}
        onRetry={handleRetry}
        onBack={() => navigate(`/student/learn/${moduleId}`)}
      />

    )
  }

  const progress = ((currentIdx + 1) / questions.length) * 100

  return (
    <div className="flex flex-col" style={{ minHeight: 'calc(100vh - 80px)' }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100">
        <button
          onClick={() => navigate(`/student/learn/${moduleId}`)}
          className="p-1.5 -ml-1.5 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ChevronLeft size={22} className="text-gray-700" />
        </button>
        <div className="text-center">
          <p className="text-xs text-gray-400 font-medium">Module Quiz</p>
          <p className="text-sm font-bold text-gray-700">
            {currentIdx + 1} / {questions.length}
          </p>
        </div>
        <div className="text-sm font-bold text-brand-blue w-10 text-right">
          {score}/{currentIdx + (feedback ? 1 : 0)}
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <div
          className="h-full bg-brand-blue transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Sign display */}
      <div className="flex-1 bg-gray-900 flex items-center justify-center">
        <SignDisplay page={currentQuestion.page} />
      </div>

      {/* Question prompt */}
      <div className="bg-white px-6 pt-4 pb-2 text-center">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">
          Which word is this sign?
        </p>
      </div>

      {/* Answer options */}
      <div className="bg-white px-4 pb-6 pt-2 grid grid-cols-2 gap-2">
        {currentQuestion.options.map((option) => {
          const isSelected = option === selectedAnswer
          const isCorrect = option === currentQuestion.page.word_en
          let cls = 'border-2 border-gray-200 bg-white text-gray-800'

          if (feedback !== null) {
            if (isCorrect) {
              cls = 'border-2 border-green-500 bg-green-50 text-green-800'
            } else if (isSelected && feedback === 'wrong') {
              cls = 'border-2 border-red-400 bg-red-50 text-red-700'
            }
          }

          return (
            <button
              key={option}
              onClick={() => handleAnswer(option)}
              disabled={feedback !== null}
              className={`py-3 px-4 rounded-2xl text-sm font-semibold transition-all ${cls}`}
            >
              {option}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function SignDisplay({ page }: { page: LearningPage }) {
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
        onError={() => setVideoError(true)}
        className="max-h-72 w-full object-contain"
      />
    )
  }

  if (page.image_path) {
    const { data } = supabase.storage.from('module-images').getPublicUrl(page.image_path)
    return (
      <img
        src={data.publicUrl}
        alt="FSL sign"
        className="max-h-72 w-full object-contain"
        onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
      />
    )
  }

  return (
    <div className="flex flex-col items-center justify-center h-64 w-full px-4 text-center">
      <div className="w-20 h-20 rounded-full bg-gray-700 flex items-center justify-center mb-3">
        <ImageOff size={32} className="text-gray-500" />
      </div>
      <p className="text-gray-400 text-sm">Sign image coming soon</p>
    </div>
  )
}

function ResultsScreen({
  score,
  total,
  passed,
  pct,
  moduleTitle,
  onRetry,
  onBack,
}: {
  score: number
  total: number
  passed: boolean
  pct: number
  moduleTitle?: string
  onRetry: () => void
  onBack: () => void
}) {
  return (
    <div
      className="flex flex-col items-center justify-center px-6 text-center"
      style={{ minHeight: 'calc(100vh - 80px)' }}
    >
      <div
        className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${
          passed ? 'bg-green-100' : 'bg-red-50'
        }`}
      >
        {passed ? (
          <Trophy size={44} className="text-brand-gold" />
        ) : (
          <XCircle size={44} className="text-red-400" />
        )}
      </div>

      <h2 className="text-2xl font-bold text-gray-800 mb-1">
        {passed ? 'Great job!' : 'Keep practicing!'}
      </h2>
      <p className="text-gray-500 text-sm mb-6">
        {moduleTitle ? `${moduleTitle} — Module Quiz` : 'Module Quiz'}
      </p>

      <div className="flex items-end gap-2 mb-2">
        <span className="text-5xl font-extrabold text-gray-800">{score}</span>
        <span className="text-2xl text-gray-400 mb-1">/ {total}</span>
      </div>
      <p className={`text-lg font-semibold mb-1 ${passed ? 'text-green-600' : 'text-red-500'}`}>
        {pct}% — {passed ? 'Passed!' : 'Not yet passed'}
      </p>
      <p className="text-xs text-gray-400 mb-4">Passing score is 70%</p>

      {passed && (
        <div className="flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-2xl px-4 py-2.5 mb-6">
          <span className="text-xl">🏅</span>
          <p className="text-sm font-semibold text-yellow-800">Badge earned! Check your profile.</p>
        </div>
      )}

      <div className="w-full space-y-3">
        <button onClick={onRetry} className="btn-primary w-full py-3">
          Try Again
        </button>
        <button onClick={onBack} className="btn-secondary w-full py-3">
          Back to Module
        </button>
      </div>
    </div>
  )
}
