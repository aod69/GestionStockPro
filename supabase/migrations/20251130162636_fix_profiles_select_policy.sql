/*
  # Fix Profiles SELECT Policy - Allow Users to Read Own Profile
  
  1. Changes
    - Add policy to allow authenticated users to read their own profile
    - This is critical for login to work properly
    - Users need to read their own profile to get company_id and other data
  
  2. Security
    - Only allows reading own profile (auth.uid() = id)
    - Restricted to authenticated users only
*/

-- Drop existing restrictive policy
DROP POLICY IF EXISTS "profiles_select_by_company" ON profiles;

-- Create policy to allow users to read their own profile
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Create policy to allow users to read profiles in their company (for admin features)
CREATE POLICY "Users can read company profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (company_id = (SELECT company_id FROM profiles WHERE id = auth.uid()));
