/*
  # Fix RLS policy for tutors table

  1. Security Updates
    - Add INSERT policy for tutors table to allow authenticated users to insert their own data
    - Ensure users can only insert records where the id matches their auth.uid()

  2. Policy Details
    - Allow INSERT operations for authenticated users
    - Restrict to inserting only their own user record (auth.uid() = id)
*/

-- Add INSERT policy for tutors table
CREATE POLICY "Tutors can insert own data"
  ON tutors
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);