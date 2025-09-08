/*
  # Create Sessions Table

  1. New Tables
    - `sessions`
      - `id` (uuid, primary key)
      - `tutor_id` (uuid, foreign key to tutors table)
      - `student_name` (text, name of the student)
      - `student_email` (text, email of the student)
      - `subject` (text, subject being taught)
      - `session_type` (text, 'one-on-one' or 'group')
      - `duration` (integer, duration in minutes)
      - `price` (decimal, price for the session)
      - `capacity` (integer, maximum number of students)
      - `current_bookings` (integer, current number of students booked)
      - `session_date` (timestamp, when the session is scheduled)
      - `status` (text, 'scheduled', 'completed', 'cancelled')
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `sessions` table
    - Add policy for tutors to read their own sessions
    - Add policy for tutors to insert their own sessions
    - Add policy for tutors to update their own sessions

  3. Indexes
    - Index on tutor_id for faster queries
    - Index on session_date for scheduling queries
    - Index on status for filtering
*/

CREATE TABLE IF NOT EXISTS sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id uuid NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  student_email text NOT NULL,
  subject text NOT NULL,
  session_type text NOT NULL CHECK (session_type IN ('one-on-one', 'group')),
  duration integer NOT NULL CHECK (duration > 0),
  price decimal(10,2) NOT NULL CHECK (price >= 0),
  capacity integer NOT NULL CHECK (capacity > 0),
  current_bookings integer NOT NULL DEFAULT 0 CHECK (current_bookings >= 0 AND current_bookings <= capacity),
  session_date timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Create policies for tutors to manage their own sessions
CREATE POLICY "Tutors can read own sessions"
  ON sessions
  FOR SELECT
  TO authenticated
  USING (tutor_id = auth.uid());

CREATE POLICY "Tutors can insert own sessions"
  ON sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (tutor_id = auth.uid());

CREATE POLICY "Tutors can update own sessions"
  ON sessions
  FOR UPDATE
  TO authenticated
  USING (tutor_id = auth.uid())
  WITH CHECK (tutor_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS sessions_tutor_id_idx ON sessions(tutor_id);
CREATE INDEX IF NOT EXISTS sessions_session_date_idx ON sessions(session_date);
CREATE INDEX IF NOT EXISTS sessions_status_idx ON sessions(status);

-- Create trigger to update updated_at column
CREATE TRIGGER update_sessions_updated_at
  BEFORE UPDATE ON sessions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();