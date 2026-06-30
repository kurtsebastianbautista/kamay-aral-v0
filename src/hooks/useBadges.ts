import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/store/authStore'

export type Badge = {
  id: string
  module_id: string | null
  title: string
  description: string
  icon: string
  created_at: string
}

// All badge definitions (static, cached indefinitely)
export function useAllBadges() {
  return useQuery({
    queryKey: ['all_badges'],
    staleTime: Infinity,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('badges')
        .select('*')
        .order('created_at')
      if (error) throw error
      return (data ?? []) as Badge[]
    },
  })
}

// Set of badge IDs the current student has earned
export function useStudentBadges() {
  const profile = useAuthStore((s) => s.profile)
  return useQuery({
    queryKey: ['student_badges', profile?.id],
    enabled: !!profile?.id && profile?.role === 'student',
    queryFn: async () => {
      const { data, error } = await supabase
        .from('student_badges')
        .select('badge_id')
        .eq('student_id', profile!.id)
      if (error) throw error
      return new Set((data ?? []).map((b) => b.badge_id as string))
    },
  })
}

// Award the badge for a module after passing the quiz; auto-awards Grand Master if all earned
export function useAwardBadge() {
  const queryClient = useQueryClient()
  const profile = useAuthStore((s) => s.profile)

  return useMutation({
    mutationFn: async ({ moduleId }: { moduleId: string }) => {
      // Find the badge for this module
      const { data: badge, error: badgeErr } = await supabase
        .from('badges')
        .select('id')
        .eq('module_id', moduleId)
        .maybeSingle()
      if (badgeErr) throw badgeErr
      if (!badge) return

      // Award module badge (upsert = safe to call multiple times)
      const { error: awardErr } = await supabase
        .from('student_badges')
        .upsert({ student_id: profile!.id, badge_id: badge.id }, { onConflict: 'student_id,badge_id' })
      if (awardErr) throw awardErr

      // Check if student now has ALL 10 module badges → award Grand Master
      const [{ data: allModuleBadges }, { data: earnedBadges }] = await Promise.all([
        supabase.from('badges').select('id').not('module_id', 'is', null),
        supabase.from('student_badges').select('badge_id').eq('student_id', profile!.id),
      ])

      const earnedSet = new Set((earnedBadges ?? []).map((b) => b.badge_id))
      const allEarned =
        (allModuleBadges?.length ?? 0) > 0 &&
        (allModuleBadges ?? []).every((b) => earnedSet.has(b.id))

      if (allEarned) {
        const { data: grandMaster } = await supabase
          .from('badges')
          .select('id')
          .is('module_id', null)
          .maybeSingle()
        if (grandMaster) {
          await supabase
            .from('student_badges')
            .upsert(
              { student_id: profile!.id, badge_id: grandMaster.id },
              { onConflict: 'student_id,badge_id' },
            )
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['student_badges'] })
    },
  })
}
