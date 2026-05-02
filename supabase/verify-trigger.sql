-- Verify if the trigger was created successfully

-- Check if the function exists
SELECT 
  'Function Status' as check_type,
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ Function exists'
    ELSE '❌ Function NOT found'
  END as status
FROM pg_proc 
WHERE proname = 'handle_new_user';

-- Check if the trigger exists
SELECT 
  'Trigger Status' as check_type,
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ Trigger exists'
    ELSE '❌ Trigger NOT found - Please create it in Dashboard'
  END as status
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

-- Show trigger details if it exists
SELECT 
  trigger_name,
  event_object_schema as schema,
  event_object_table as table,
  event_manipulation as event,
  action_timing as timing,
  action_orientation as orientation
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';

-- Check profiles table
SELECT 
  'Profiles Table' as check_type,
  COUNT(*) || ' profiles exist' as status
FROM profiles;

-- Check auth users
SELECT 
  'Auth Users' as check_type,
  COUNT(*) || ' users registered' as status
FROM auth.users;

-- Find users without profiles
SELECT 
  'Missing Profiles' as check_type,
  COUNT(*) || ' users need profiles' as status
FROM auth.users au
LEFT JOIN profiles p ON au.id = p.id
WHERE p.id IS NULL;
