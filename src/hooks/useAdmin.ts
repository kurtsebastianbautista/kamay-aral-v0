import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export type AdminStats = {
  teacher_count: number
  student_count: number
  active_code_count: number
  used_code_count: number
}

export type AdminTeacher = {
  id: string
  full_name: string
  email: string
  school_name: string | null
  student_count: number
  created_at: string
}

export type AdminStudent = {
  id: string
  full_name: string
  email: string
  school_id: string | null
  teacher_id: string | null
  teacher_name: string
  created_at: string
}

export function useAdminStats() {
  return useQuery({
    queryKey: ['admin_stats'],
    queryFn: async () => {
      const [
        { count: teacherCount },
        { count: studentCount },
        { count: activeCount },
        { count: usedCount },
      ] = await Promise.all([
        supabase.from('teacher_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('student_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('verification_codes').select('*', { count: 'exact', head: true }).eq('is_used', false),
        supabase.from('verification_codes').select('*', { count: 'exact', head: true }).eq('is_used', true),
      ])

      return {
        teacher_count: teacherCount ?? 0,
        student_count: studentCount ?? 0,
        active_code_count: activeCount ?? 0,
        used_code_count: usedCount ?? 0,
      } as AdminStats
    },
  })
}

export function useAdminTeachers() {
  return useQuery({
    queryKey: ['admin_teachers'],
    queryFn: async () => {
      const { data: tps, error: tpErr } = await supabase
        .from('teacher_profiles')
        .select('id, school_name')

      if (tpErr) throw tpErr
      if (!tps || tps.length === 0) return [] as AdminTeacher[]

      const teacherIds = tps.map((t) => t.id)

      const [{ data: profiles, error: pErr }, { data: sps, error: spErr }] = await Promise.all([
        supabase.from('profiles').select('id, full_name, email, created_at').in('id', teacherIds),
        supabase.from('student_profiles').select('teacher_id').in('teacher_id', teacherIds),
      ])

      if (pErr) throw pErr
      if (spErr) throw spErr

      return teacherIds.map((id) => {
        const p = profiles?.find((x) => x.id === id)
        const tp = tps.find((x) => x.id === id)
        const studentCount = sps?.filter((s) => s.teacher_id === id).length ?? 0
        return {
          id,
          full_name: p?.full_name ?? '',
          email: p?.email ?? '',
          school_name: tp?.school_name ?? null,
          student_count: studentCount,
          created_at: p?.created_at ?? '',
        } as AdminTeacher
      })
    },
  })
}

export function useAdminStudents() {
  return useQuery({
    queryKey: ['admin_students'],
    queryFn: async () => {
      const { data: sps, error: spErr } = await supabase
        .from('student_profiles')
        .select('id, teacher_id')

      if (spErr) throw spErr
      if (!sps || sps.length === 0) return [] as AdminStudent[]

      const studentIds = sps.map((s) => s.id)
      const teacherIds = [...new Set(sps.map((s) => s.teacher_id).filter(Boolean))]

      const [{ data: studentProfiles, error: pErr }, { data: teacherProfiles, error: tpErr }] =
        await Promise.all([
          supabase
            .from('profiles')
            .select('id, full_name, email, school_id, created_at')
            .in('id', studentIds),
          teacherIds.length > 0
            ? supabase.from('profiles').select('id, full_name').in('id', teacherIds as string[])
            : Promise.resolve({ data: [], error: null }),
        ])

      if (pErr) throw pErr
      if (tpErr) throw tpErr

      return sps.map((sp) => {
        const p = studentProfiles?.find((x) => x.id === sp.id)
        const t = teacherProfiles?.find((x) => x.id === sp.teacher_id)
        return {
          id: sp.id,
          full_name: p?.full_name ?? '',
          email: p?.email ?? '',
          school_id: p?.school_id ?? null,
          teacher_id: sp.teacher_id ?? null,
          teacher_name: t?.full_name ?? 'Unassigned',
          created_at: p?.created_at ?? '',
        } as AdminStudent
      })
    },
  })
}
