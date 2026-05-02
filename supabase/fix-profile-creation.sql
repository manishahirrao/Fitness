-- Fix: Automatic Profile Creation on User Signup
-- Run this in Supabase SQL Editor

-- Step 1: Create the function to handle new user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  -- Insert new profile for the user
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'customer'
  );
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the signup
    RAISE WARNING 'Error creating profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- Step 2: You need to create the trigger in Supabase Dashboard
-- Go to: Database > Triggers > Create a new trigger
-- 
-- Settings:
-- - Name: on_auth_user_created
-- - Table: auth.users
-- - Events: Insert
-- - Type: After
-- - Orientation: Row
-- - Function: public.handle_new_user()

-- Verify the function was created
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname = 'handle_new_user';
