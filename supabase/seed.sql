-- ============================================================
-- Kamay Aral — Seed: Initial Admin Account
-- ============================================================
-- STEP 1: In Supabase Dashboard → Authentication → Users → "Add user"
--         Set email: admin@kamayaral.edu  (or your preferred admin email)
--         Set a strong password and click "Create user"
--
-- STEP 2: Copy the UUID from the newly created user row.
--
-- STEP 3: Run the UPDATE below (the trigger already inserted a profile
--         row with role='student' from the metadata default — we promote it):

UPDATE public.profiles
SET
  role      = 'admin',
  full_name = 'System Administrator',
  school_id = 'ADMIN-001'
WHERE email = 'bautistakurtsebastian2004@gmail.com';   -- replace with your actual admin email

-- ============================================================
-- STEP 4: Generate the first teacher verification code so a teacher can register.
--         Replace 'ADMIN-UUID-HERE' with the admin profile's id.

INSERT INTO public.verification_codes (code, created_by)
VALUES
  ('KAMAYARAL-T1', (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1)),
  ('KAMAYARAL-T2', (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1)),
  ('KAMAYARAL-T3', (SELECT id FROM public.profiles WHERE role = 'admin' LIMIT 1));

-- After this, share e.g. 'KAMAYARAL-T1' with the first teacher to register.
-- ============================================================
