/*
  # Add public read access for booking functionality

  1. Security Updates
    - Add policy for anonymous users to read session types for booking
    - Add policy for anonymous users to read availability for booking
    - Add policy for anonymous users to read existing bookings for conflict checking
  
  2. Purpose
    - Enable public booking pages to display tutor's sessions and availability
    - Allow conflict checking without authentication
    - Maintain security by only allowing SELECT operations
*/

-- Allow anonymous users to read session types for booking
CREATE POLICY "Allow anonymous users to read sessions for booking"
  ON sessions
  FOR SELECT
  TO anon
  USING (status = 'scheduled');

-- Allow anonymous users to read availability for booking
CREATE POLICY "Allow anonymous users to read availability for booking"
  ON availability
  FOR SELECT
  TO anon
  USING (true);

-- Allow anonymous users to read confirmed bookings for conflict checking
CREATE POLICY "Allow anonymous users to read confirmed bookings for conflict checking"
  ON bookings
  FOR SELECT
  TO anon
  USING (status = 'confirmed');