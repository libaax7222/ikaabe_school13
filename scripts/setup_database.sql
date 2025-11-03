-- Complete Database Setup Script for Ikaabe School SaaS
-- Run this script in Supabase SQL Editor

-- ============================================
-- STEP 1: Enable Row Level Security on profiles
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- ============================================
-- STEP 2: Drop existing policies if any
-- ============================================
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Super admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Super admins can manage all profiles" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON profiles;

-- ============================================
-- STEP 3: Create RLS Policies
-- ============================================

-- Allow users to read their own profile
CREATE POLICY "Users can view their own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update their own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- Allow authenticated users to insert their own profile
CREATE POLICY "Enable insert for authenticated users"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

-- Allow super admins to view all profiles
CREATE POLICY "Super admins can view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'super_admin'
  )
);

-- Allow super admins to manage all profiles
CREATE POLICY "Super admins can manage all profiles"
ON profiles FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role = 'super_admin'
  )
);

-- ============================================
-- STEP 4: Create or update super admin profile
-- ============================================

-- For abdirizakh2019@gmail.com
INSERT INTO profiles (id, email, name, role, created_at)
SELECT 
  id,
  'abdirizakh2019@gmail.com',
  'Super Admin',
  'super_admin',
  NOW()
FROM auth.users 
WHERE email = 'abdirizakh2019@gmail.com'
ON CONFLICT (id) DO UPDATE 
SET role = 'super_admin',
    name = 'Super Admin';

-- ============================================
-- STEP 5: Verify setup
-- ============================================

-- Check if profile exists
SELECT 
  p.id,
  p.email,
  p.name,
  p.role,
  u.email as auth_email,
  u.confirmed_at
FROM profiles p
JOIN auth.users u ON u.id = p.id
WHERE p.email = 'abdirizakh2019@gmail.com';

-- Check RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE tablename = 'profiles';
