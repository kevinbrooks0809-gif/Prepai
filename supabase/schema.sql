-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  stripe_customer_id TEXT UNIQUE,
  subscription_status TEXT NOT NULL DEFAULT 'free' CHECK (subscription_status IN ('free', 'pro')),
  subscription_id TEXT,
  interviews_this_month INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Interviews table
CREATE TABLE IF NOT EXISTS public.interviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  job_title TEXT NOT NULL,
  company_name TEXT,
  job_description TEXT,
  experience_level TEXT NOT NULL DEFAULT 'mid' CHECK (experience_level IN ('junior', 'mid', 'senior', 'staff')),
  status TEXT NOT NULL DEFAULT 'ready' CHECK (status IN ('generating', 'ready', 'in_progress', 'completed')),
  questions JSONB NOT NULL DEFAULT '[]',
  overall_score INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Interview answers table
CREATE TABLE IF NOT EXISTS public.interview_answers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  interview_id UUID REFERENCES public.interviews(id) ON DELETE CASCADE NOT NULL,
  question_index INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  transcript TEXT,
  feedback JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(interview_id, question_index)
);

-- RLS Policies
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_answers ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only see/edit their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Service role can do anything (for API routes)
CREATE POLICY "Service role full access profiles" ON public.profiles
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Interviews: users can CRUD their own interviews
CREATE POLICY "Users can view own interviews" ON public.interviews
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create interviews" ON public.interviews
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own interviews" ON public.interviews
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Service role full access interviews" ON public.interviews
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Interview answers: users can CRUD via their interviews
CREATE POLICY "Users can view own answers" ON public.interview_answers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.interviews
      WHERE interviews.id = interview_answers.interview_id
      AND interviews.user_id = auth.uid()
    )
  );

CREATE POLICY "Service role full access answers" ON public.interview_answers
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Function: auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: fire on new user creation
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Function: reset monthly interview count (call via cron or manually)
CREATE OR REPLACE FUNCTION public.reset_monthly_interviews()
RETURNS void AS $$
BEGIN
  UPDATE public.profiles SET interviews_this_month = 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ─────────────────────────────────────────────────────────────────
-- Monthly interview count reset (run once in Supabase SQL Editor)
-- ─────────────────────────────────────────────────────────────────
-- 1. Enable the pg_cron extension (Dashboard → Database → Extensions → pg_cron)
--    or run: CREATE EXTENSION IF NOT EXISTS pg_cron;
--
-- 2. Schedule the reset to run at midnight on the 1st of every month:
--
--    SELECT cron.schedule(
--      'reset-monthly-interviews',
--      '0 0 1 * *',
--      'SELECT public.reset_monthly_interviews()'
--    );
--
-- To verify the job is scheduled:
--    SELECT * FROM cron.job;
--
-- To remove the job if needed:
--    SELECT cron.unschedule('reset-monthly-interviews');
-- ─────────────────────────────────────────────────────────────────

-- Indexes
CREATE INDEX IF NOT EXISTS idx_interviews_user_id ON public.interviews(user_id);
CREATE INDEX IF NOT EXISTS idx_interviews_created_at ON public.interviews(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_answers_interview_id ON public.interview_answers(interview_id);
CREATE INDEX IF NOT EXISTS idx_profiles_stripe_customer ON public.profiles(stripe_customer_id);
