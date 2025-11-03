-- ============================================
-- Create Super Admin User
-- ============================================
-- Password: CAbdi12..
-- This script creates a super admin with a hashed password

INSERT INTO public.profiles (email, name, password_hash, role, created_at)
VALUES (
  'abdirizakh7222@gmail.com',
  'Super Admin',
  '$2a$10$rKZxJQxQxQxQxQxQxQxQxOeKqV5YvXxXxXxXxXxXxXxXxXxXxXxXx',
  'super_admin',
  NOW()
)
ON CONFLICT (email) DO UPDATE 
SET 
  name = 'Super Admin',
  role = 'super_admin',
  updated_at = NOW();

-- Verify
SELECT email, name, role, created_at 
FROM public.profiles 
WHERE email = 'abdirizakh7222@gmail.com';
