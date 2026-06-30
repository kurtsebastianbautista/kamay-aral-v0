import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'

export type ModuleProgressEntry = { completed: number; total: number }
export type ModuleProgressMap = Record<string, ModuleProgressEntry>

// Completed submodule IDs for a student within one module (for detail page checkmarks)
export function useModuleProgress(moduleId: string | undefined) {
  const profile = useAuthStore((s) => s.profile)
  return useQuery({
    queryKey: ['module_progress', moduleId, profile?.id],
    enabled: !!moduleId && !!profile?.id && profile.role === 'student',
    queryFn: async () => {
      const { data: subs, error: subsErr } = await supabase
        .from('submodules')
        .select('id')
        .eq('module_id', moduleId!)
      if (subsErr) throw subsErr
      if (!subs || subs.length === 0) return [] as string[]

      const { data: completed, error: compErr } = await supabase
        .from('submodule_progress')
        .select('submodule_id')
        .eq('student_id', profile!.id)
        .in('submodule_id', subs.map((s) => s.id))
      if (compErr) throw compErr

      return (completed?.map((c) => c.submodule_id as string) ?? [])
    },
  })
}

// Per-module progress summary across ALL modules (for LearnPage and HomePage)
export function useAllModulesProgress() {
  const profile = useAuthStore((s) => s.profile)
  return useQuery({
    queryKey: ['all_modules_progress', profile?.id],
    enabled: !!profile?.id && profile?.role === 'student',
    queryFn: async () => {
      const [{ data: allLearning }, { data: completedData }] = await Promise.all([
        supabase.from('submodules').select('id, module_id').eq('type', 'learning'),
        supabase
          .from('submodule_progress')
          .select('submodule_id')
          .eq('student_id', profile!.id),
      ])

      const completedSet = new Set(completedData?.map((c) => c.submodule_id) ?? [])

      const map: ModuleProgressMap = {}
      allLearning?.forEach((s) => {
        const entry = map[s.module_id] ?? { completed: 0, total: 0 }
        map[s.module_id] = {
          completed: entry.completed + (completedSet.has(s.id) ? 1 : 0),
          total: entry.total + 1,
        }
      })
      return map
    },
  })
}

// Mark a learning submodule complete when student clicks Done
export function useMarkSubmoduleComplete() {
  const queryClient = useQueryClient()
  const profile = useAuthStore((s) => s.profile)

  return useMutation({
    mutationFn: async ({
      submoduleId,
    }: {
      submoduleId: string
      moduleId: string
    }) => {
      const { error } = await supabase.from('submodule_progress').upsert(
        { student_id: profile!.id, submodule_id: submoduleId },
        { onConflict: 'student_id,submodule_id' },
      )
      if (error) throw error
    },
    onSuccess: (_, { moduleId }) => {
      queryClient.invalidateQueries({ queryKey: ['module_progress', moduleId] })
      queryClient.invalidateQueries({ queryKey: ['all_modules_progress'] })
    },
  })
}
