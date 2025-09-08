/*
  # Add timezone support for tutors

  1. Changes
    - Add `timezone` column to `tutors` table with default 'UTC'
    - Update existing tutors to have UTC timezone as default
    - Add constraint to ensure valid timezone values

  2. Security
    - No RLS changes needed as timezone is part of tutor profile
*/

-- Add timezone column to tutors table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tutors' AND column_name = 'timezone'
  ) THEN
    ALTER TABLE tutors ADD COLUMN timezone text DEFAULT 'UTC' NOT NULL;
  END IF;
END $$;

-- Add check constraint for common timezones (can be expanded)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'tutors_timezone_check'
  ) THEN
    ALTER TABLE tutors ADD CONSTRAINT tutors_timezone_check 
    CHECK (timezone IN (
      'UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
      'America/Toronto', 'America/Vancouver', 'Europe/London', 'Europe/Paris', 'Europe/Berlin',
      'Europe/Rome', 'Europe/Madrid', 'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Kolkata',
      'Australia/Sydney', 'Australia/Melbourne', 'Pacific/Auckland'
    ));
  END IF;
END $$;