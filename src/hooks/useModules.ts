import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'
import type { Module, Submodule, LearningPage, ModuleWithAccess } from '@/types'

// ---------------------------------------------------------------------------
// Student: fetch all modules, filtered by teacher's access settings
// ---------------------------------------------------------------------------
export function useModules() {
  const userId = useAuthStore((s) => s.user?.id)

  return useQuery({
    queryKey: ['modules', userId],
    queryFn: async (): Promise<ModuleWithAccess[]> => {
      const [{ data: modules, error }, { data: studentProfile }] = await Promise.all([
        supabase.from('modules').select('*').order('order_index'),
        supabase.from('student_profiles').select('teacher_id').eq('id', userId!).maybeSingle(),
      ])

      if (error) throw error

      let accessMap: Record<string, boolean> = {}
      if (studentProfile?.teacher_id) {
        const { data: accessRecords } = await supabase
          .from('module_access')
          .select('module_id, is_available')
          .eq('teacher_id', studentProfile.teacher_id)

        if (accessRecords) {
          for (const r of accessRecords) {
            accessMap[r.module_id as string] = r.is_available as boolean
          }
        }
      }

      return (modules ?? []).map((m) => ({
        ...(m as Module),
        isAvailable: accessMap[m.id] !== false,
      }))
    },
    enabled: !!userId,
  })
}

// ---------------------------------------------------------------------------
// Teacher: fetch all modules + their own access records
// ---------------------------------------------------------------------------
export function useTeacherModules(teacherId: string | undefined) {
  return useQuery({
    queryKey: ['teacher_modules', teacherId],
    queryFn: async () => {
      const [{ data: modules, error }, { data: accessRecords }] = await Promise.all([
        supabase.from('modules').select('*').order('order_index'),
        supabase
          .from('module_access')
          .select('module_id, is_available')
          .eq('teacher_id', teacherId!),
      ])

      if (error) throw error

      const accessMap: Record<string, boolean> = {}
      for (const r of accessRecords ?? []) {
        accessMap[r.module_id as string] = r.is_available as boolean
      }

      return (modules ?? []).map((m) => ({
        ...(m as Module),
        isAvailable: accessMap[m.id] !== false,
      }))
    },
    enabled: !!teacherId,
  })
}

// ---------------------------------------------------------------------------
// Teacher: toggle a module's availability (upsert)
// ---------------------------------------------------------------------------
export function useToggleModuleAccess(teacherId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ moduleId, newValue }: { moduleId: string; newValue: boolean }) => {
      const { error } = await supabase.from('module_access').upsert(
        { module_id: moduleId, teacher_id: teacherId!, is_available: newValue },
        { onConflict: 'module_id,teacher_id' },
      )
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher_modules', teacherId] })
    },
  })
}

// ---------------------------------------------------------------------------
// Submodules for a given module
// ---------------------------------------------------------------------------
export function useSubmodules(moduleId: string | undefined) {
  return useQuery({
    queryKey: ['submodules', moduleId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('submodules')
        .select('*')
        .eq('module_id', moduleId!)
        .order('order_index')

      if (error) throw error
      return data as Submodule[]
    },
    enabled: !!moduleId,
  })
}

// ---------------------------------------------------------------------------
// Learning pages for a given submodule
// ---------------------------------------------------------------------------
export function useLearningPages(submoduleId: string | undefined) {
  return useQuery({
    queryKey: ['learning_pages', submoduleId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('learning_pages')
        .select('*')
        .eq('submodule_id', submoduleId!)
        .order('order_index')

      if (error) throw error
      return data as LearningPage[]
    },
    enabled: !!submoduleId,
  })
}
