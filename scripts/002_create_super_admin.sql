-- Create Super Admin User
-- This script creates a super admin user with email: abdirizakh7222@gmail.com

-- First, create the user in Supabase Authentication:
-- 1. Go to Supabase Dashboard → Authentication → Users
-- 2. Click "Add user" → "Create new user"
-- 3. Email: abdirizakh7222@gmail.com
-- 4. Password: CAbdi12..
-- 5. Check "Auto Confirm User"
-- 6. Click "Create user"

-- Then run this script to create the profile with super_admin role

-- Removed updated_at column since it doesn't exist in the actual profiles table
INSERT INTO profiles (id, email, name, role, created_at)
SELECT 
  id,
  'abdirizakh7222@gmail.com',
  'Super Admin',
  'super_admin',
  NOW()
FROM auth.users 
WHERE email = 'abdirizakh7222@gmail.com'
ON CONFLICT (id) DO UPDATE 
SET role = 'super_admin',
    name = 'Super Admin';
