-- Make a user an admin
-- This script must be run in Supabase SQL Editor with proper permissions
-- Replace 'manishkishor2003@gmail.com' with your actual email address

-- IMPORTANT: This needs to be run as a SECURITY DEFINER function to bypass RLS and triggers

-- Step 1: Create a temporary function to update the role
CREATE OR REPLACE FUNCTION make_user_admin(user_email TEXT)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Temporarily disable the trigger
  ALTER TABLE profiles DISABLE TRIGGER trg_prevent_role_change;
  
  -- Update the role
  UPDATE profiles 
  SET role = 'admin' 
  WHERE email = user_email;
  
  -- Re-enable the trigger
  ALTER TABLE profiles ENABLE TRIGGER trg_prevent_role_change;
  
  RAISE NOTICE 'User % has been made an admin', user_email;
END;
$$;

-- Step 2: Execute the function with your email
SELECT make_user_admin('manishkishor2003@gmail.com');

-- Step 3: Verify the change
SELECT id, email, full_name, role, created_at 
FROM profiles 
WHERE email = 'manishkishor2003@gmail.com';

-- Step 4: Clean up (optional - remove the function after use)
-- DROP FUNCTION IF EXISTS make_user_admin(TEXT);
