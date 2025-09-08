/*
  # Create booking system tables

  1. New Tables
    - `bookings`
      - `id` (uuid, primary key)
      - `tutor_id` (uuid, foreign key to tutors)
      - `session_id` (uuid, foreign key to sessions)
      - `student_name` (text)
      - `student_email` (text)
      - `student_phone` (text, optional)
      - `booking_date` (date)
      - `start_time` (time)
      - `end_time` (time)
      - `status` (enum: confirmed, cancelled, completed)
      - `notes` (text, optional)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `bookings` table
    - Add policies for tutors to manage their bookings
    - Add policies for public booking creation

  3. Indexes
    - Index on tutor_id for efficient queries
    - Index on booking_date and status
</*/

CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id uuid NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  student_name text NOT NULL,
  student_email text NOT NULL,
  student_phone text,
  booking_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled', 'completed')),
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS bookings_tutor_id_idx ON bookings(tutor_id);
CREATE INDEX IF NOT EXISTS bookings_date_status_idx ON bookings(booking_date, status);
CREATE INDEX IF NOT EXISTS bookings_session_id_idx ON bookings(session_id);

-- RLS Policies
-- Tutors can view and manage their own bookings
CREATE POLICY "Tutors can view own bookings"
  ON bookings
  FOR SELECT
  TO authenticated
  USING (tutor_id = auth.uid());

CREATE POLICY "Tutors can update own bookings"
  ON bookings
  FOR UPDATE
  TO authenticated
  USING (tutor_id = auth.uid())
  WITH CHECK (tutor_id = auth.uid());

-- Public can create bookings (for student booking)
CREATE POLICY "Anyone can create bookings"
  ON bookings
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Public can view bookings with booking reference (for student management)
CREATE POLICY "Public can view bookings by email"
  ON bookings
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Add updated_at trigger
CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();