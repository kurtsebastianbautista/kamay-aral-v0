-- ============================================================
-- Kamay Aral — Phase 3: Quiz Attempts Schema
-- Run in Supabase SQL Editor after 002_modules_schema.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS public.module_quiz_attempts (
  id         UUID     PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID     NOT NULL REFERENCES public.profiles(id)  ON DELETE CASCADE,
  module_id  UUID     NOT NULL REFERENCES public.modules(id)   ON DELETE CASCADE,
  score      INT      NOT NULL,
  total      INT      NOT NULL,
  passed     BOOLEAN  NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.module_quiz_attempts ENABLE ROW LEVEL SECURITY;

-- Students can read their own attempts
CREATE POLICY "quiz_select_own" ON public.module_quiz_attempts
  FOR SELECT USING (student_id = auth.uid());

-- Students can submit their own attempts
CREATE POLICY "quiz_insert_own" ON public.module_quiz_attempts
  FOR INSERT WITH CHECK (student_id = auth.uid());

-- Teachers can see attempts for students in their class
CREATE POLICY "quiz_select_teacher" ON public.module_quiz_attempts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.student_profiles sp
      WHERE sp.id = module_quiz_attempts.student_id
        AND sp.teacher_id = auth.uid()
    )
  );

CREATE POLICY "quiz_all_admin" ON public.module_quiz_attempts
  FOR ALL USING (public.get_user_role() = 'admin');
