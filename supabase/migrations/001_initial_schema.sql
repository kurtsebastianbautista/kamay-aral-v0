-- ============================================================
-- Kamay Aral — Phase 1 Schema
-- Run this in Supabase SQL Editor (Project > SQL Editor > New query)
-- ============================================================

-- -------------------------------------------------------
-- TABLES
-- -------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id                      UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role                    TEXT NOT NULL CHECK (role IN ('student', 'teacher', 'admin')),
  full_name               TEXT NOT NULL,
  school_id               TEXT,
  email                   TEXT NOT NULL,
  must_change_credentials BOOLEAN NOT NULL DEFAULT FALSE,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.teacher_profiles (
  id                     UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  school_name            TEXT,
  verification_code_used TEXT
);

CREATE TABLE IF NOT EXISTS public.student_profiles (
  id         UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.verification_codes (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code       TEXT UNIQUE NOT NULL,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  used_by    UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_used    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -------------------------------------------------------
-- ROW LEVEL SECURITY
-- -------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_codes ENABLE ROW LEVEL SECURITY;

-- Helper: returns role of the currently authenticated user without a circular ref
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid()
$$;

-- ---- profiles ----

CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_select_teacher_sees_students" ON public.profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.student_profiles sp
      WHERE sp.id = profiles.id AND sp.teacher_id = auth.uid()
    )
  );

CREATE POLICY "profiles_select_admin_all" ON public.profiles
  FOR SELECT USING (public.get_user_role() = 'admin');

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_update_admin_all" ON public.profiles
  FOR UPDATE USING (public.get_user_role() = 'admin');

-- Trigger function inserts profiles as SECURITY DEFINER, no INSERT policy needed for anon

-- ---- teacher_profiles ----

CREATE POLICY "teacher_profiles_select_own" ON public.teacher_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "teacher_profiles_select_admin" ON public.teacher_profiles
  FOR SELECT USING (public.get_user_role() = 'admin');

CREATE POLICY "teacher_profiles_insert_own" ON public.teacher_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "teacher_profiles_update_own" ON public.teacher_profiles
  FOR UPDATE USING (auth.uid() = id);

-- ---- student_profiles ----

CREATE POLICY "student_profiles_select_own" ON public.student_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "student_profiles_select_teacher" ON public.student_profiles
  FOR SELECT USING (teacher_id = auth.uid());

CREATE POLICY "student_profiles_select_admin" ON public.student_profiles
  FOR SELECT USING (public.get_user_role() = 'admin');

-- Inserted by Edge Function (Phase 7); allow admin to insert too
CREATE POLICY "student_profiles_insert_admin" ON public.student_profiles
  FOR INSERT WITH CHECK (public.get_user_role() = 'admin');

-- ---- verification_codes ----

-- Anyone can read codes table to copy from list (admin UI reads this)
CREATE POLICY "codes_select_admin" ON public.verification_codes
  FOR SELECT USING (public.get_user_role() = 'admin');

CREATE POLICY "codes_insert_admin" ON public.verification_codes
  FOR INSERT WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "codes_update_admin" ON public.verification_codes
  FOR UPDATE USING (public.get_user_role() = 'admin');

-- -------------------------------------------------------
-- TRIGGER: auto-create profile row when auth user signs up
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role, must_change_credentials)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student'),
    COALESCE((NEW.raw_user_meta_data->>'must_change_credentials')::boolean, FALSE)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -------------------------------------------------------
-- RPC: verify a teacher code without exposing all codes
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION public.verify_teacher_code(p_code TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.verification_codes
    WHERE code = p_code AND is_used = FALSE
  )
$$;

-- -------------------------------------------------------
-- RPC: complete teacher registration atomically
-- Called after supabase.auth.signUp() succeeds
-- -------------------------------------------------------

CREATE OR REPLACE FUNCTION public.register_teacher(
  p_full_name        TEXT,
  p_school_id        TEXT,
  p_school_name      TEXT,
  p_verification_code TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_code_id UUID;
  v_user_id UUID;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Not authenticated');
  END IF;

  SELECT id INTO v_code_id
  FROM public.verification_codes
  WHERE code = p_verification_code AND is_used = FALSE
  LIMIT 1;

  IF v_code_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Invalid or already used verification code');
  END IF;

  -- Update the auto-created profile with full teacher info
  UPDATE public.profiles
  SET full_name = p_full_name, school_id = p_school_id
  WHERE id = v_user_id;

  -- Upsert teacher_profiles row
  INSERT INTO public.teacher_profiles (id, school_name, verification_code_used)
  VALUES (v_user_id, p_school_name, p_verification_code)
  ON CONFLICT (id) DO UPDATE
    SET school_name = EXCLUDED.school_name,
        verification_code_used = EXCLUDED.verification_code_used;

  -- Mark code as consumed
  UPDATE public.verification_codes
  SET is_used = TRUE, used_by = v_user_id
  WHERE id = v_code_id;

  RETURN jsonb_build_object('success', true);
END;
$$;
