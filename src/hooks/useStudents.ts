import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export type TeacherStudent = {
  id: string
  full_name: string
  email: string
  school_id: string | null
  created_at: string
}

export type TeacherStats = {
  student_count: number
  active_modules: number
  students_with_progress: number
  avg_quiz_score: number
}

// List all students for a teacher
export function useTeacherStudents(teacherId: string | undefined) {
  return useQuery({
    queryKey: ['teacher_students', teacherId],
    enabled: !!teacherId,
    queryFn: async () => {
      // Two queries: student_profiles → profiles (RLS policy added in 006 migration)
      const { data: sps, error: spErr } = await supabase
        .from('student_profiles')
        .select('id')
        .eq('teacher_id', teacherId!)

      if (spErr) throw spErr
      if (!sps || sps.length === 0) return [] as TeacherStudent[]

      const ids = sps.map((s) => s.id)

      // school_id lives in profiles, not student_profiles
      const { data: profiles, error: pErr } = await supabase
        .from('profiles')
        .select('id, full_name, email, school_id, created_at')
        .in('id', ids)

      if (pErr) throw pErr

      return ids.map((id) => {
        const p = profiles?.find((x) => x.id === id)
        return {
          id,
          full_name: p?.full_name ?? '',
          email: p?.email ?? '',
          school_id: p?.school_id ?? null,
          created_at: p?.created_at ?? '',
        } as TeacherStudent
      })
    },
  })
}

// Aggregate stats via a Security Definer RPC (added in 006 migration)
export function useTeacherStats(teacherId: string | undefined) {
  return useQuery({
    queryKey: ['teacher_stats', teacherId],
    enabled: !!teacherId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_teacher_stats', {
        p_teacher_id: teacherId!,
      })
      if (error) throw error
      return data as TeacherStats
    },
  })
}

// Create a student via the Edge Function (needs service role — can't run client-side)
export function useCreateStudent(teacherId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: {
      fullName: string
      schoolId: string
      email: string
      password: string
    }) => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('Not authenticated')

      // Send the anon key as Authorization so Supabase's gateway always accepts
      // it (the user JWT gets rejected by the gateway even with --no-verify-jwt).
      // The user's real token goes in x-user-token for our own auth check.
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-student`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
            'x-user-token': session.access_token,
          },
          body: JSON.stringify(params),
        },
      )

      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`)
      return data as { id: string; email: string }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher_students', teacherId] })
      queryClient.invalidateQueries({ queryKey: ['teacher_stats', teacherId] })
    },
  })
}

// Remove a student from the teacher's roster (keeps auth account, removes link)
export function useRemoveStudent(teacherId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (studentId: string) => {
      const { error } = await supabase
        .from('student_profiles')
        .delete()
        .eq('id', studentId)
        .eq('teacher_id', teacherId!)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teacher_students', teacherId] })
      queryClient.invalidateQueries({ queryKey: ['teacher_stats', teacherId] })
    },
  })
}
