/*
  # Fix Profiles Policy Infinite Recursion
  
  1. Changes
    - Remove recursive policy that causes infinite loop
    - Keep only simple policy to read own profile
    - Company-wide profile reading will be handled differently
  
  2. Security
    - Users can read their own profile (auth.uid() = id)
    - No recursion risk
*/

-- Drop the recursive policy
DROP POLICY IF EXISTS "Users can read company profiles" ON profiles;

-- Keep only the simple, non-recursive policy
-- (Policy "Users can read own profile" already exists and works)
