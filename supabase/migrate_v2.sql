-- Migration v2: Add company_name column + update experience_level constraint
-- Run this in the Supabase SQL Editor

-- Add company_name column (safe to run multiple times)
ALTER TABLE public.interviews
  ADD COLUMN IF NOT EXISTS company_name TEXT;

-- Update experience_level constraint to include 'staff'
ALTER TABLE public.interviews
  DROP CONSTRAINT IF EXISTS interviews_experience_level_check;

ALTER TABLE public.interviews
  ADD CONSTRAINT interviews_experience_level_check
  CHECK (experience_level IN ('junior', 'mid', 'senior', 'staff'));
