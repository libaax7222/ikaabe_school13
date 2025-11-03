-- Check user authentication and profile status
-- Run this in Supabase SQL Editor to diagnose login issues

-- ============================================
-- Check if user exists in auth.users and is confirmed
-- ============================================
SELECT 
  id,
  email,
  confirmed_at,
  email_confirmed_at,
  created_at,
  last_sign_in_at,
  raw_user_meta_data
FROM auth.users 
WHERE email = 'abdirizakh2019@gmail.com';

-- ============================================
-- Check if profile exists and role is correct
-- ============================================
SELECT 
  p.id,
  p.email,
  p.name,
  p.role,
  p.school_id,
  p.created_at,
  u.confirmed_at as auth_confirmed_at
FROM profiles p
LEFT JOIN auth.users u ON u.id = p.id
WHERE p.email = 'abdirizakh2019@gmail.com';

-- ============================================
-- Check RLS policies on profiles table
-- ============================================
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'profiles';
