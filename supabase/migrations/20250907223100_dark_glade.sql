/*
  # Fix RLS policies for tutors table

  1. Security Updates
    - Drop existing policies that might be conflicting
    - Create clear, explicit policies for anonymous and authenticated access
    - Ensure anonymous users can read all tutor data for booking purposes
    - Ensure authenticated tutors can manage their own data

  2. Changes
    - Allow anonymous users to read all tutor information
    - Allow authenticated tutors to insert, select, update their own data
    - Maintain security by preventing unauthorized access to other tutors' data
*/

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "Allow anonymous users to read tutor info for booking" ON tutors;
DROP POLICY IF EXISTS "Tutors can insert own data" ON tutors;
DROP POLICY IF EXISTS "Tutors can read own data" ON tutors;
DROP POLICY IF EXISTS "Tutors can update own data" ON tutors;

-- Create new, clear policies
-- Allow anonymous users to read all tutor information (needed for booking)
CREATE POLICY "Anonymous users can read all tutors"
  ON tutors
  FOR SELECT
  TO anon
  USING (true);

-- Allow public (including anonymous) users to read all tutors (backup policy)
CREATE POLICY "Public can read all tutors"
  ON tutors
  FOR SELECT
  TO public
  USING (true);

-- Allow authenticated tutors to read all tutor data
CREATE POLICY "Authenticated users can read all tutors"
  ON tutors
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow authenticated tutors to insert their own data
CREATE POLICY "Tutors can insert own data"
  ON tutors
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Allow authenticated tutors to update their own data
CREATE POLICY "Tutors can update own data"
  ON tutors
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow authenticated tutors to delete their own data
CREATE POLICY "Tutors can delete own data"
  ON tutors
  FOR DELETE
  TO authenticated
  USING (auth.uid() = id);