/*
  # Create availability table

  1. New Tables
    - `availability`
      - `id` (uuid, primary key)
      - `tutor_id` (uuid, foreign key to tutors)
      - `day_of_week` (text, day name)
      - `start_time` (time)
      - `end_time` (time)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on `availability` table
    - Add policies for tutors to manage their own availability

  3. Indexes
    - Add index on tutor_id for efficient queries
    - Add index on day_of_week for filtering
*/

CREATE TABLE IF NOT EXISTS availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id uuid NOT NULL REFERENCES tutors(id) ON DELETE CASCADE,
  day_of_week text NOT NULL CHECK (day_of_week IN ('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday')),
  start_time time NOT NULL,
  end_time time NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT availability_time_check CHECK (start_time < end_time)
);

-- Enable RLS
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Tutors can read own availability"
  ON availability
  FOR SELECT
  TO authenticated
  USING (tutor_id = auth.uid());

CREATE POLICY "Tutors can insert own availability"
  ON availability
  FOR INSERT
  TO authenticated
  WITH CHECK (tutor_id = auth.uid());

CREATE POLICY "Tutors can update own availability"
  ON availability
  FOR UPDATE
  TO authenticated
  USING (tutor_id = auth.uid())
  WITH CHECK (tutor_id = auth.uid());

CREATE POLICY "Tutors can delete own availability"
  ON availability
  FOR DELETE
  TO authenticated
  USING (tutor_id = auth.uid());

-- Create indexes
CREATE INDEX IF NOT EXISTS availability_tutor_id_idx ON availability(tutor_id);
CREATE INDEX IF NOT EXISTS availability_day_of_week_idx ON availability(day_of_week);

-- Create trigger for updated_at
CREATE TRIGGER update_availability_updated_at
  BEFORE UPDATE ON availability
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();