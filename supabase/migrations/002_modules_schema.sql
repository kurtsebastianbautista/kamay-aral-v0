-- ============================================================
-- Kamay Aral — Phase 2: Module Content Schema
-- Updated to reflect the official module PDF reference
-- Run in Supabase SQL Editor after 001_initial_schema.sql
--
-- NOTE: If you already ran a previous version of this file,
-- run these cleanup lines first, then re-run the whole script:
--   DELETE FROM public.learning_pages;
--   DELETE FROM public.submodules;
--   DELETE FROM public.modules;
-- ============================================================

-- -------------------------------------------------------
-- TABLES
-- -------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.modules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT,
  order_index INT NOT NULL UNIQUE,
  cover_image TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.submodules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id   UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  type        TEXT NOT NULL CHECK (type IN ('learning', 'assessment')),
  order_index INT NOT NULL,
  UNIQUE (module_id, order_index)
);

CREATE TABLE IF NOT EXISTS public.learning_pages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submodule_id UUID NOT NULL REFERENCES public.submodules(id) ON DELETE CASCADE,
  word_en      TEXT NOT NULL,
  image_path   TEXT,   -- Supabase Storage path: bucket module-images
  video_path   TEXT,   -- Supabase Storage path: bucket module-videos
  order_index  INT NOT NULL,
  UNIQUE (submodule_id, order_index)
);

-- Teachers control module visibility per class
CREATE TABLE IF NOT EXISTS public.module_access (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id       UUID NOT NULL REFERENCES public.modules(id) ON DELETE CASCADE,
  teacher_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_available    BOOLEAN NOT NULL DEFAULT TRUE,
  available_from  TIMESTAMPTZ,
  available_until TIMESTAMPTZ,
  UNIQUE (module_id, teacher_id)
);

-- -------------------------------------------------------
-- ROW LEVEL SECURITY
-- -------------------------------------------------------

ALTER TABLE public.modules        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submodules     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.module_access  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "modules_select_auth"    ON public.modules FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "modules_all_admin"      ON public.modules FOR ALL   USING (public.get_user_role() = 'admin');

CREATE POLICY "submodules_select_auth" ON public.submodules FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "submodules_all_admin"   ON public.submodules FOR ALL   USING (public.get_user_role() = 'admin');

CREATE POLICY "pages_select_auth"      ON public.learning_pages FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "pages_all_admin"        ON public.learning_pages FOR ALL   USING (public.get_user_role() = 'admin');

CREATE POLICY "access_select_teacher"  ON public.module_access FOR SELECT USING (teacher_id = auth.uid());
CREATE POLICY "access_select_student"  ON public.module_access FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.student_profiles sp WHERE sp.id = auth.uid() AND sp.teacher_id = module_access.teacher_id)
);
CREATE POLICY "access_select_admin"    ON public.module_access FOR SELECT USING (public.get_user_role() = 'admin');
CREATE POLICY "access_insert_teacher"  ON public.module_access FOR INSERT WITH CHECK (teacher_id = auth.uid());
CREATE POLICY "access_update_teacher"  ON public.module_access FOR UPDATE USING (teacher_id = auth.uid());
CREATE POLICY "access_all_admin"       ON public.module_access FOR ALL   USING (public.get_user_role() = 'admin');

-- -------------------------------------------------------
-- SEED: 10 Modules (titles match the official PDF)
-- -------------------------------------------------------

INSERT INTO public.modules (title, order_index) VALUES
  ('Alphabet',                         1),
  ('Numbers and Counting',             2),
  ('Greetings and Basic Expressions',  3),
  ('Colors, Shapes, and Sizes',        4),
  ('Feelings and Emotions',            5),
  ('Family and People',                6),
  ('School and Classroom',             7),
  ('Days, Months, and Time',           8),
  ('Food, Drink, and Daily Routines',  9),
  ('Simple Conversations',            10)
ON CONFLICT (order_index) DO UPDATE SET title = EXCLUDED.title;

-- -------------------------------------------------------
-- SEED: Submodules (learning + assessment pairs per module)
-- -------------------------------------------------------

INSERT INTO public.submodules (module_id, title, type, order_index)
SELECT m.id, sub.title, sub.type::TEXT, sub.ord
FROM public.modules m
JOIN (VALUES
  -- Module 1: Alphabet
  ('Alphabet', 'A to G',                          'learning',    1),
  ('Alphabet', 'A to G Assessment',               'assessment',  2),
  ('Alphabet', 'H to N',                          'learning',    3),
  ('Alphabet', 'H to N Assessment',               'assessment',  4),
  ('Alphabet', 'O to U',                          'learning',    5),
  ('Alphabet', 'O to U Assessment',               'assessment',  6),
  ('Alphabet', 'V to Z',                          'learning',    7),
  ('Alphabet', 'V to Z Assessment',               'assessment',  8),

  -- Module 2: Numbers and Counting
  ('Numbers and Counting', '1 to 10',                    'learning',    1),
  ('Numbers and Counting', '1 to 10 Assessment',         'assessment',  2),
  ('Numbers and Counting', '11 to 20',                   'learning',    3),
  ('Numbers and Counting', '11 to 20 Assessment',        'assessment',  4),
  ('Numbers and Counting', 'Tens and Hundreds',          'learning',    5),
  ('Numbers and Counting', 'Tens and Hundreds Assessment','assessment', 6),
  ('Numbers and Counting', 'Quantity Words',             'learning',    7),
  ('Numbers and Counting', 'Quantity Words Assessment',  'assessment',  8),

  -- Module 3: Greetings and Basic Expressions
  ('Greetings and Basic Expressions', 'Common Greetings',             'learning',    1),
  ('Greetings and Basic Expressions', 'Common Greetings Assessment',  'assessment',  2),
  ('Greetings and Basic Expressions', 'Polite Phrases',               'learning',    3),
  ('Greetings and Basic Expressions', 'Polite Phrases Assessment',    'assessment',  4),
  ('Greetings and Basic Expressions', 'Basic Responses',              'learning',    5),
  ('Greetings and Basic Expressions', 'Basic Responses Assessment',   'assessment',  6),

  -- Module 4: Colors, Shapes, and Sizes
  ('Colors, Shapes, and Sizes', 'Colors',             'learning',    1),
  ('Colors, Shapes, and Sizes', 'Colors Assessment',  'assessment',  2),
  ('Colors, Shapes, and Sizes', 'Shapes',             'learning',    3),
  ('Colors, Shapes, and Sizes', 'Shapes Assessment',  'assessment',  4),
  ('Colors, Shapes, and Sizes', 'Sizes',              'learning',    5),
  ('Colors, Shapes, and Sizes', 'Sizes Assessment',   'assessment',  6),

  -- Module 5: Feelings and Emotions
  ('Feelings and Emotions', 'Basic Emotions',             'learning',    1),
  ('Feelings and Emotions', 'Basic Emotions Assessment',  'assessment',  2),
  ('Feelings and Emotions', 'More Feelings',              'learning',    3),
  ('Feelings and Emotions', 'More Feelings Assessment',   'assessment',  4),

  -- Module 6: Family and People
  ('Family and People', 'Immediate Family',              'learning',    1),
  ('Family and People', 'Immediate Family Assessment',   'assessment',  2),
  ('Family and People', 'Extended Family',               'learning',    3),
  ('Family and People', 'Extended Family Assessment',    'assessment',  4),
  ('Family and People', 'People Around Us',              'learning',    5),
  ('Family and People', 'People Around Us Assessment',   'assessment',  6),

  -- Module 7: School and Classroom
  ('School and Classroom', 'School Supplies',             'learning',    1),
  ('School and Classroom', 'School Supplies Assessment',  'assessment',  2),
  ('School and Classroom', 'School Places',               'learning',    3),
  ('School and Classroom', 'School Places Assessment',    'assessment',  4),
  ('School and Classroom', 'Classroom Actions',           'learning',    5),
  ('School and Classroom', 'Classroom Actions Assessment','assessment',  6),

  -- Module 8: Days, Months, and Time
  ('Days, Months, and Time', 'Days of the Week',             'learning',    1),
  ('Days, Months, and Time', 'Days of the Week Assessment',  'assessment',  2),
  ('Days, Months, and Time', 'Months of the Year',           'learning',    3),
  ('Days, Months, and Time', 'Months of the Year Assessment','assessment',  4),
  ('Days, Months, and Time', 'Time Expressions',             'learning',    5),
  ('Days, Months, and Time', 'Time Expressions Assessment',  'assessment',  6),

  -- Module 9: Food, Drink, and Daily Routines
  ('Food, Drink, and Daily Routines', 'Common Foods',             'learning',    1),
  ('Food, Drink, and Daily Routines', 'Common Foods Assessment',  'assessment',  2),
  ('Food, Drink, and Daily Routines', 'Drinks',                   'learning',    3),
  ('Food, Drink, and Daily Routines', 'Drinks Assessment',        'assessment',  4),
  ('Food, Drink, and Daily Routines', 'Daily Routines',           'learning',    5),
  ('Food, Drink, and Daily Routines', 'Daily Routines Assessment','assessment',  6),

  -- Module 10: Simple Conversations
  ('Simple Conversations', 'Question Words',                  'learning',    1),
  ('Simple Conversations', 'Question Words Assessment',       'assessment',  2),
  ('Simple Conversations', 'Pronouns and Location',           'learning',    3),
  ('Simple Conversations', 'Pronouns and Location Assessment','assessment',  4),
  ('Simple Conversations', 'Conversation Phrases',            'learning',    5),
  ('Simple Conversations', 'Conversation Phrases Assessment', 'assessment',  6)

) AS sub(module_title, title, type, ord) ON m.title = sub.module_title
ON CONFLICT (module_id, order_index) DO UPDATE SET title = EXCLUDED.title, type = EXCLUDED.type;

-- -------------------------------------------------------
-- SEED: Learning pages (all words from the PDF)
-- Each block targets one learning submodule.
-- -------------------------------------------------------

-- Module 1 > A to G
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('A',1),('B',2),('C',3),('D',4),('E',5),('F',6),('G',7)) AS w(word_en,idx)
WHERE m.title='Alphabet' AND s.title='A to G' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 1 > H to N
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('H',1),('I',2),('J',3),('K',4),('L',5),('M',6),('N',7)) AS w(word_en,idx)
WHERE m.title='Alphabet' AND s.title='H to N' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 1 > O to U
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('O',1),('P',2),('Q',3),('R',4),('S',5),('T',6),('U',7)) AS w(word_en,idx)
WHERE m.title='Alphabet' AND s.title='O to U' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 1 > V to Z
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('V',1),('W',2),('X',3),('Y',4),('Z',5)) AS w(word_en,idx)
WHERE m.title='Alphabet' AND s.title='V to Z' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 2 > 1 to 10
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('1',1),('2',2),('3',3),('4',4),('5',5),('6',6),('7',7),('8',8),('9',9),('10',10)) AS w(word_en,idx)
WHERE m.title='Numbers and Counting' AND s.title='1 to 10' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 2 > 11 to 20
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('11',1),('12',2),('13',3),('14',4),('15',5),('16',6),('17',7),('18',8),('19',9),('20',10)) AS w(word_en,idx)
WHERE m.title='Numbers and Counting' AND s.title='11 to 20' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 2 > Tens and Hundreds
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('30',1),('40',2),('50',3),('60',4),('70',5),('80',6),('90',7),('100',8)) AS w(word_en,idx)
WHERE m.title='Numbers and Counting' AND s.title='Tens and Hundreds' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 2 > Quantity Words
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('Many',1),('Few',2),('None',3),('All',4),('First',5),('Second',6),('Third',7),('Last',8)) AS w(word_en,idx)
WHERE m.title='Numbers and Counting' AND s.title='Quantity Words' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 3 > Common Greetings
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Hi/Hello',1),('Good morning',2),('Good noon',3),('Good afternoon',4),
  ('Good evening',5),('Good night',6),('How are you?',7),('I''m fine',8)
) AS w(word_en,idx)
WHERE m.title='Greetings and Basic Expressions' AND s.title='Common Greetings' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 3 > Polite Phrases
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Nice to meet you',1),('Thank you',2),('You''re welcome',3),('Goodbye',4),
  ('See you tomorrow',5),('See you later',6),('Sorry',7),('Excuse me',8)
) AS w(word_en,idx)
WHERE m.title='Greetings and Basic Expressions' AND s.title='Polite Phrases' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 3 > Basic Responses
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Yes',1),('No',2),('I don''t know',3),('Please repeat',4),('I don''t understand',5)
) AS w(word_en,idx)
WHERE m.title='Greetings and Basic Expressions' AND s.title='Basic Responses' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 4 > Colors
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Red',1),('Blue',2),('Yellow',3),('Green',4),('Orange',5),
  ('Purple',6),('Pink',7),('White',8),('Black',9),('Brown',10)
) AS w(word_en,idx)
WHERE m.title='Colors, Shapes, and Sizes' AND s.title='Colors' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 4 > Shapes
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('Circle',1),('Square',2),('Triangle',3),('Rectangle',4),('Star',5),('Heart',6)) AS w(word_en,idx)
WHERE m.title='Colors, Shapes, and Sizes' AND s.title='Shapes' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 4 > Sizes
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('Big',1),('Small',2),('Long',3),('Short',4),('Fat',5),('Thin',6)) AS w(word_en,idx)
WHERE m.title='Colors, Shapes, and Sizes' AND s.title='Sizes' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 5 > Basic Emotions
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Happy',1),('Sad',2),('Angry',3),('Scared',4),
  ('Surprised',5),('Tired',6),('Hungry',7),('Thirsty',8)
) AS w(word_en,idx)
WHERE m.title='Feelings and Emotions' AND s.title='Basic Emotions' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 5 > More Feelings
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Hurt/Pain',1),('Okay',2),('Shy',3),('Excited',4),('Confused',5),('Bored',6),('Worried',7)
) AS w(word_en,idx)
WHERE m.title='Feelings and Emotions' AND s.title='More Feelings' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 6 > Immediate Family
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Mother',1),('Father',2),('Older brother',3),('Older sister',4),('Youngest',5),('Sibling',6)
) AS w(word_en,idx)
WHERE m.title='Family and People' AND s.title='Immediate Family' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 6 > Extended Family
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Grandfather',1),('Grandmother',2),('Uncle',3),('Aunt',4),('Cousin',5),('Family',6)
) AS w(word_en,idx)
WHERE m.title='Family and People' AND s.title='Extended Family' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 6 > People Around Us
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Teacher',1),('Classmate',2),('Friend',3),('Child',4),('Boy',5),('Girl',6),('Doctor',7),('Guard',8)
) AS w(word_en,idx)
WHERE m.title='Family and People' AND s.title='People Around Us' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 7 > School Supplies
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Pencil',1),('Paper',2),('Book',3),('Bag',4),('Ruler',5),
  ('Scissors',6),('Glue',7),('Crayon',8),('Whiteboard',9),('Chalk',10)
) AS w(word_en,idx)
WHERE m.title='School and Classroom' AND s.title='School Supplies' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 7 > School Places
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Classroom',1),('Restroom/CR',2),('Canteen',3),('Playground',4),('Office',5),('School',6),('Library',7)
) AS w(word_en,idx)
WHERE m.title='School and Classroom' AND s.title='School Places' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 7 > Classroom Actions
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('Read',1),('Write',2),('Listen',3),('Stand',4),('Sit',5),('Raise hand',6)) AS w(word_en,idx)
WHERE m.title='School and Classroom' AND s.title='Classroom Actions' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 8 > Days of the Week
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Monday',1),('Tuesday',2),('Wednesday',3),('Thursday',4),('Friday',5),('Saturday',6),('Sunday',7)
) AS w(word_en,idx)
WHERE m.title='Days, Months, and Time' AND s.title='Days of the Week' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 8 > Months of the Year
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('January',1),('February',2),('March',3),('April',4),('May',5),('June',6),
  ('July',7),('August',8),('September',9),('October',10),('November',11),('December',12)
) AS w(word_en,idx)
WHERE m.title='Days, Months, and Time' AND s.title='Months of the Year' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 8 > Time Expressions
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Today',1),('Tomorrow',2),('Yesterday',3),('Morning',4),('Noon',5),
  ('Afternoon',6),('Evening',7),('Early',8),('Late',9)
) AS w(word_en,idx)
WHERE m.title='Days, Months, and Time' AND s.title='Time Expressions' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 9 > Common Foods
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Rice',1),('Bread',2),('Egg',3),('Fish',4),('Chicken',5),
  ('Vegetables',6),('Fruit',7),('Banana',8),('Apple',9)
) AS w(word_en,idx)
WHERE m.title='Food, Drink, and Daily Routines' AND s.title='Common Foods' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 9 > Drinks
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES ('Water',1),('Milk',2),('Juice',3)) AS w(word_en,idx)
WHERE m.title='Food, Drink, and Daily Routines' AND s.title='Drinks' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 9 > Daily Routines
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Eat',1),('Drink',2),('Sleep',3),('Wake up',4),('Take a bath',5),('Cook',6),
  ('Shop',7),('Play',8),('Watch',9),('Study',10),('Brush teeth',11)
) AS w(word_en,idx)
WHERE m.title='Food, Drink, and Daily Routines' AND s.title='Daily Routines' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 10 > Question Words
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('What?',1),('Who?',2),('Where?',3),('When?',4),('Why?',5),('How?',6),('How many?',7)
) AS w(word_en,idx)
WHERE m.title='Simple Conversations' AND s.title='Question Words' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 10 > Pronouns and Location
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Here',1),('There',2),('I/Me',3),('You',4),('He/She',5),('We',6),('They',7)
) AS w(word_en,idx)
WHERE m.title='Simple Conversations' AND s.title='Pronouns and Location' ON CONFLICT (submodule_id,order_index) DO NOTHING;

-- Module 10 > Conversation Phrases
INSERT INTO public.learning_pages (submodule_id, word_en, order_index)
SELECT s.id, w.word_en, w.idx FROM public.submodules s JOIN public.modules m ON m.id = s.module_id
CROSS JOIN (VALUES
  ('Can you repeat?',1),('Thank you for helping',2),('Don''t',3),('Okay/Alright',4),
  ('Let''s go',5),('Wait a moment',6),('Help me',7),('I''m here',8),('Where are you?',9)
) AS w(word_en,idx)
WHERE m.title='Simple Conversations' AND s.title='Conversation Phrases' ON CONFLICT (submodule_id,order_index) DO NOTHING;
