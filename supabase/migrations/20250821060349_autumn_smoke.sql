/*
  # Add DELETE policy for sessions table

  1. Security
    - Add policy for authenticated users to delete their own sessions
    - Ensures tutors can only delete sessions where tutor_id matches their auth.uid()
*/

-- Add DELETE policy for sessions table
CREATE POLICY "Tutors can delete own sessions"
  ON sessions
  FOR DELETE
  TO authenticated
  USING (tutor_id = auth.uid());