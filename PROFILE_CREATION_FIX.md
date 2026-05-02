# Fix: Profile Not Created on Registration

## Problem
When users register, their profile is not being created in the `profiles` table automatically.

## Solution
Set up a database trigger that automatically creates a profile when a new user signs up.

---

## Step-by-Step Fix

### Option 1: Using Supabase Dashboard (Recommended)

#### Step 1: Create the Function
1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Click **New Query**
4. Copy and paste this SQL:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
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
    RAISE WARNING 'Error creating profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;
```

5. Click **Run** (or press Ctrl+Enter)
6. You should see: "Success. No rows returned"

#### Step 2: Create the Trigger
1. In Supabase Dashboard, go to **Database** → **Triggers**
2. Click **Create a new trigger**
3. Fill in the form:
   - **Name**: `on_auth_user_created`
   - **Table**: `auth.users` (select from dropdown)
   - **Events**: Check **Insert**
   - **Type**: Select **After**
   - **Orientation**: Select **Row**
   - **Function to trigger**: Select `public.handle_new_user()` from dropdown
4. Click **Save**

#### Step 3: Test It
1. Try registering a new user
2. Go to **Database** → **Table Editor** → **profiles**
3. You should see the new profile created automatically

---

### Option 2: Using SQL Editor Only (Alternative)

If you have the right permissions, you can run this complete script:

```sql
-- Create the function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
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
    RAISE WARNING 'Error creating profile for user %: %', NEW.id, SQLERRM;
    RETURN NEW;
END;
$$;

-- Create the trigger (requires superuser or owner permissions)
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

---

## Fix Existing Users (Manual)

If you already have users without profiles, run this to create profiles for them:

```sql
-- Create profiles for existing users who don't have one
INSERT INTO public.profiles (id, email, full_name, role)
SELECT 
  au.id,
  au.email,
  COALESCE(au.raw_user_meta_data->>'full_name', ''),
  'customer'
FROM auth.users au
LEFT JOIN public.profiles p ON au.id = p.id
WHERE p.id IS NULL;

-- Check how many profiles were created
SELECT COUNT(*) as profiles_created FROM public.profiles;
```

---

## Verify the Fix

### 1. Check if Function Exists
```sql
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname = 'handle_new_user';
```

Should return 1 row with the function details.

### 2. Check if Trigger Exists
```sql
SELECT 
  trigger_name,
  event_manipulation,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';
```

Should return 1 row showing the trigger on `auth.users`.

### 3. Test Registration
1. Register a new test user
2. Check the profiles table:
```sql
SELECT id, email, full_name, role, created_at 
FROM public.profiles 
ORDER BY created_at DESC 
LIMIT 5;
```

You should see the new profile immediately after registration.

---

## Troubleshooting

### Error: "must be owner of relation users"
**Solution**: Use the Supabase Dashboard method (Option 1) instead of SQL Editor.

### Profile still not created
**Check**:
1. Is the function created? Run the verification query above
2. Is the trigger created? Check in Dashboard → Database → Triggers
3. Check Supabase logs for errors: Dashboard → Logs → Database

### Trigger exists but not working
**Fix**:
1. Delete the trigger: Dashboard → Database → Triggers → Delete
2. Recreate it following Step 2 above
3. Make sure the function name is exactly `public.handle_new_user()`

### Users registered before the fix
Run the "Fix Existing Users" SQL above to create profiles for them.

---

## Alternative: Client-Side Profile Creation (Backup)

If you can't set up the trigger, you can improve the client-side approach:

Update `src/app/(auth)/register/page.tsx`:

```typescript
// After successful signup
if (data.user) {
  // Wait a moment for Supabase to process
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Create profile with retry logic
  let retries = 3;
  while (retries > 0) {
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id: data.user.id,
        full_name: fullName,
        email: email,
        role: 'customer',
      });

    if (!profileError) break;
    
    console.error('Profile creation error:', profileError);
    retries--;
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  setSuccess(true);
}
```

**Note**: The trigger method (Option 1) is much more reliable and is the recommended approach.

---

## Why This Happens

The profile creation was happening in client-side code, which can fail due to:
- Network issues
- RLS policies blocking the insert
- Race conditions
- User closing the browser too quickly

The database trigger is more reliable because:
- ✅ Runs server-side (always executes)
- ✅ Atomic with user creation
- ✅ No network dependency
- ✅ Bypasses RLS with SECURITY DEFINER
- ✅ Automatic for all signup methods (email, OAuth, etc.)

---

## Summary

**Recommended Steps**:
1. Run the function creation SQL in SQL Editor
2. Create the trigger in Dashboard → Database → Triggers
3. Test with a new registration
4. Run the "Fix Existing Users" SQL if needed

**Time Required**: 5 minutes

**Status After Fix**: ✅ All new registrations will automatically create profiles

---

**Need Help?**
- Check Supabase Logs: Dashboard → Logs → Database
- Check RLS Policies: Dashboard → Database → Policies
- Verify profiles table exists: Dashboard → Database → Tables

