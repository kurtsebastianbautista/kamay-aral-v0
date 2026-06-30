-- ============================================================
-- Kamay Aral — Phase 5: Badge System Schema
-- Run in Supabase SQL Editor after 004_progress_schema.sql
-- ============================================================

-- Badge definitions (seeded below, one per module + Grand Master)
CREATE TABLE IF NOT EXISTS public.badges (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id   UUID        REFERENCES public.modules(id) ON DELETE SET NULL,
  title       TEXT        NOT NULL,
  description TEXT        NOT NULL,
  icon        TEXT        NOT NULL,  -- emoji displayed in UI
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Junction: which badges a student has earned
CREATE TABLE IF NOT EXISTS public.student_badges (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID        NOT NULL REFERENCES public.profiles(id)  ON DELETE CASCADE,
  badge_id   UUID        NOT NULL REFERENCES public.badges(id)    ON DELETE CASCADE,
  earned_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (student_id, badge_id)
);

-- -------------------------------------------------------
-- RLS
-- -------------------------------------------------------

ALTER TABLE public.badges         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_badges ENABLE ROW LEVEL SECURITY;

-- Anyone authenticated can read badge definitions
CREATE POLICY "badges_select_auth"  ON public.badges FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "badges_all_admin"    ON public.badges FOR ALL   USING (public.get_user_role() = 'admin');

-- Students can see their own earned badges
CREATE POLICY "sb_select_own"       ON public.student_badges FOR SELECT USING (student_id = auth.uid());
CREATE POLICY "sb_insert_own"       ON public.student_badges FOR INSERT WITH CHECK (student_id = auth.uid());

-- Teachers can see earned badges of their students
CREATE POLICY "sb_select_teacher"   ON public.student_badges FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.student_profiles sp
    WHERE sp.id = student_badges.student_id AND sp.teacher_id = auth.uid()
  )
);
CREATE POLICY "sb_all_admin"        ON public.student_badges FOR ALL USING (public.get_user_role() = 'admin');

-- -------------------------------------------------------
-- SEED: 10 module badges + 1 Grand Master
-- -------------------------------------------------------

INSERT INTO public.badges (module_id, title, description, icon) VALUES
  ((SELECT id FROM public.modules WHERE order_index = 1),  'Alphabet Scholar',   'Passed the Alphabet quiz',                      '🤟'),
  ((SELECT id FROM public.modules WHERE order_index = 2),  'Number Whiz',        'Passed the Numbers and Counting quiz',           '🔢'),
  ((SELECT id FROM public.modules WHERE order_index = 3),  'Greeting Pro',       'Passed the Greetings quiz',                     '👋'),
  ((SELECT id FROM public.modules WHERE order_index = 4),  'Color Expert',       'Passed the Colors, Shapes, and Sizes quiz',     '🎨'),
  ((SELECT id FROM public.modules WHERE order_index = 5),  'Emotion Expert',     'Passed the Feelings and Emotions quiz',          '😊'),
  ((SELECT id FROM public.modules WHERE order_index = 6),  'Family Friend',      'Passed the Family and People quiz',              '👨‍👩‍👧'),
  ((SELECT id FROM public.modules WHERE order_index = 7),  'School Star',        'Passed the School and Classroom quiz',           '📚'),
  ((SELECT id FROM public.modules WHERE order_index = 8),  'Time Keeper',        'Passed the Days, Months, and Time quiz',         '📅'),
  ((SELECT id FROM public.modules WHERE order_index = 9),  'Routine Pro',        'Passed the Food, Drink, and Routines quiz',     '🍚'),
  ((SELECT id FROM public.modules WHERE order_index = 10), 'Conversation Ready', 'Passed the Simple Conversations quiz',           '💬'),
  (NULL,                                                   'FSL Champion',       'Earned all 10 module badges — true FSL master!', '🏆')
ON CONFLICT DO NOTHING;
