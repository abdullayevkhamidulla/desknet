-- Create profile_views table to track real profile views
CREATE TABLE IF NOT EXISTS profile_views (
  id SERIAL PRIMARY KEY,
  profile_id TEXT NOT NULL,
  viewer_id TEXT,
  viewer_ip TEXT,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_profile_views_profile_id ON profile_views(profile_id);
CREATE INDEX IF NOT EXISTS idx_profile_views_viewed_at ON profile_views(viewed_at);

-- Add profile_setup_complete column to users table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'profile_setup_complete'
  ) THEN
    ALTER TABLE users ADD COLUMN profile_setup_complete BOOLEAN DEFAULT FALSE;
  END IF;
END $$;

-- Add date_of_birth column to users table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'date_of_birth'
  ) THEN
    ALTER TABLE users ADD COLUMN date_of_birth DATE;
  END IF;
END $$;

-- Add specialization column to users table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'specialization'
  ) THEN
    ALTER TABLE users ADD COLUMN specialization TEXT;
  END IF;
END $$;

-- Add completed_questions column to track setup progress
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'users' AND column_name = 'completed_questions'
  ) THEN
    ALTER TABLE users ADD COLUMN completed_questions INTEGER DEFAULT 0;
  END IF;
END $$;
