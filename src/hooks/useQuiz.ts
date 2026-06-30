import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import type { LearningPage } from '@/types'

export function useAllModuleLearningPages(moduleId: string | undefined) {
  return useQuery({
    queryKey: ['all_module_pages', moduleId],
    enabled: !!moduleId,
    staleTime: 1000 * 60 * 10,
    queryFn: async () => {
      const { data: subs, error: subsErr } = await supabase
        .from('submodules')
        .select('id')
        .eq('module_id', moduleId!)
        .eq('type', 'learning')

      if (subsErr) throw subsErr
      if (!subs || subs.length === 0) return [] as LearningPage[]

      const { data: pages, error: pagesErr } = await supabase
        .from('learning_pages')
        .select('*')
        .in('submodule_id', subs.map((s) => s.id))

      if (pagesErr) throw pagesErr
      return (pages ?? []) as LearningPage[]
    },
  })
}

export function useBestQuizScore(moduleId: string | undefined) {
  const profile = useAuthStore((s) => s.profile)
  return useQuery({
    queryKey: ['best_quiz_score', moduleId, profile?.id],
    enabled: !!moduleId && !!profile?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('module_quiz_attempts')
        .select('score, total, passed')
        .eq('module_id', moduleId!)
        .eq('student_id', profile!.id)
        .order('score', { ascending: false })
        .limit(1)
        .maybeSingle()
      if (error) throw error
      return data as { score: number; total: number; passed: boolean } | null
    },
  })
}

export function useSubmitQuizAttempt() {
  const queryClient = useQueryClient()
  const profile = useAuthStore((s) => s.profile)

  return useMutation({
    mutationFn: async ({
      moduleId,
      score,
      total,
    }: {
      moduleId: string
      score: number
      total: number
    }) => {
      const { error } = await supabase.from('module_quiz_attempts').insert({
        student_id: profile!.id,
        module_id: moduleId,
        score,
        total,
        passed: score / total >= 0.7,
      })
      if (error) throw error
    },
    onSuccess: (_, { moduleId }) => {
      queryClient.invalidateQueries({ queryKey: ['best_quiz_score', moduleId] })
    },
  })
}

export type QuizQuestion = {
  page: LearningPage
  options: string[]
}

export function buildQuizQuestions(allPages: LearningPage[], count = 10): QuizQuestion[] {
  if (allPages.length === 0) return []

  const shuffled = [...allPages].sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, Math.min(count, shuffled.length))

  return selected.map((page) => {
    const distractors = allPages
      .filter((p) => p.id !== page.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((p) => p.word_en)

    const options = [...distractors, page.word_en].sort(() => Math.random() - 0.5)
    return { page, options }
  })
}
