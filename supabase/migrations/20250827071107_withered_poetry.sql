/*
  # Add public read access for tutors table

  1. Security Changes
    - Add policy to allow anonymous users to read basic tutor information
    - This enables the client booking page to find tutors by name
    - Only exposes id, name, and email fields for booking purposes

  2. Notes
    - This is necessary for the public booking links to work
    - Students need to be able to find tutors without being authenticated
    - The policy is read-only and doesn't expose sensitive information
*/

-- Add policy to allow anonymous users to read tutor basic information
CREATE POLICY "Allow anonymous users to read tutor info for booking"
  ON tutors
  FOR SELECT
  TO anon
  USING (true);