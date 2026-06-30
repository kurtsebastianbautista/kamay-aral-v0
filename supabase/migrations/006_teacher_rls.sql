-- ============================================================
-- Kamay Aral — Phase 7: Teacher ↔ Student RLS + Stats RPC
-- Run in Supabase SQL Editor after 005_badges_schema.sql
-- ============================================================

-- Allow teachers to read their own students' profiles
CREATE POLICY "profiles_select_teacher_students" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.student_profiles sp
      WHERE sp.id = profiles.id AND sp.teacher_id = auth.uid()
    )
  );

-- Allow teachers to remove students from their roster
CREATE POLICY "sp_delete_teacher" ON public.student_profiles
  FOR DELETE USING (teacher_id = auth.uid());

-- -------------------------------------------------------
-- Stats function: returns key metrics for a teacher
-- Called with supabase.rpc('get_teacher_stats', { p_teacher_id })
-- -------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_teacher_stats(p_teacher_id UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_student_count          BIGINT;
  v_active_modules         BIGINT;
  v_students_with_progress BIGINT;
  v_avg_quiz_score         NUMERIC;
BEGIN
  -- Guard: only the teacher themselves (or admin) may call this
  IF auth.uid() != p_teacher_id AND public.get_user_role() != 'admin' THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT COUNT(*) INTO v_student_count
  FROM public.student_profiles
  WHERE teacher_id = p_teacher_id;

  SELECT COUNT(*) INTO v_active_modules
  FROM public.module_access
  WHERE teacher_id = p_teacher_id AND is_available = true;

  SELECT COUNT(DISTINCT sp.student_id) INTO v_students_with_progress
  FROM public.submodule_progress sp
  JOIN public.student_profiles stp ON stp.id = sp.student_id
  WHERE stp.teacher_id = p_teacher_id;

  SELECT COALESCE(ROUND(AVG(mqa.score::NUMERIC / mqa.total * 100)), 0) INTO v_avg_quiz_score
  FROM public.module_quiz_attempts mqa
  JOIN public.student_profiles stp ON stp.id = mqa.student_id
  WHERE stp.teacher_id = p_teacher_id;

  RETURN json_build_object(
    'student_count',          v_student_count,
    'active_modules',         v_active_modules,
    'students_with_progress', v_students_with_progress,
    'avg_quiz_score',         v_avg_quiz_score
  );
END;
$$;
