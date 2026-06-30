-- ============================================================
-- Kamay Aral — Phase 4: Progress Tracking Schema
-- Run in Supabase SQL Editor after 003_quiz_schema.sql
-- ============================================================

-- One row per completed learning submodule per student (upsert-safe)
CREATE TABLE IF NOT EXISTS public.submodule_progress (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   UUID        NOT NULL REFERENCES public.profiles(id)   ON DELETE CASCADE,
  submodule_id UUID        NOT NULL REFERENCES public.submodules(id) ON DELETE CASCADE,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, submodule_id)
);

ALTER TABLE public.submodule_progress ENABLE ROW LEVEL SECURITY;

-- Students can read their own progress
CREATE POLICY "progress_select_own" ON public.submodule_progress
  FOR SELECT USING (student_id = auth.uid());

-- Students can insert/update their own progress
CREATE POLICY "progress_insert_own" ON public.submodule_progress
  FOR INSERT WITH CHECK (student_id = auth.uid());

CREATE POLICY "progress_update_own" ON public.submodule_progress
  FOR UPDATE USING (student_id = auth.uid());

-- Teachers can read progress of their students
CREATE POLICY "progress_select_teacher" ON public.submodule_progress
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.student_profiles sp
      WHERE sp.id = submodule_progress.student_id
        AND sp.teacher_id = auth.uid()
    )
  );

CREATE POLICY "progress_all_admin" ON public.submodule_progress
  FOR ALL USING (public.get_user_role() = 'admin');
