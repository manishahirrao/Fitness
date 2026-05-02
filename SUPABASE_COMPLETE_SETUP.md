# Supabase Complete Setup Guide
## Everything You Need for Production Database

**Last Updated**: May 2, 2026  
**Estimated Time**: 30 minutes

---

## 📋 What You'll Set Up

1. ✅ Supabase Project
2. ✅ Database Schema (17+ tables)
3. ✅ Row Level Security (RLS) Policies
4. ✅ Database Functions & Triggers
5. ✅ Storage Buckets for Images
6. ✅ Authentication Configuration
7. ✅ Profile Auto-Creation Trigger

---

## Step 1: Create Supabase Project (5 minutes)

### 1.1 Sign Up

1. Go to https://supabase.com
2. Click **Start your project**
3. Sign up with:
   - GitHub (recommended)
   - Email
   - Google

### 1.2 Create New Project

1. Click **New Project**
2. Select or create an **Organization**
3. Fill in project details:

```
Project Name: stuti-creation-fitness-prod
Database Password: [Create strong password - SAVE THIS!]
Region: Mumbai (ap-south-1) - Closest to India
Pricing Plan: Free ($0/month)
```

4. Click **Create new project**
5. Wait 2-3 minutes for setup

### 1.3 Save Your Credentials

Go to **Settings** → **API**

Copy and save these (you'll need them):

```bash
# Project URL
https://xxxxxxxxxxxxx.supabase.co

# API Keys
anon public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (KEEP SECRET!)

# Database Password (from step 1.2)
[Your database password]
```

⚠️ **IMPORTANT**: 
- `anon public` key is safe to use in frontend
- `service_role` key must NEVER be exposed to frontend
- Store these in `.env.local` (never commit to git)

---

## Step 2: Set Up Database Schema (10 minutes)

### 2.1 Run Main Schema

1. In Supabase Dashboard, click **SQL Editor** (left sidebar)
2. Click **New query**
3. Open your local file: `supabase/schema.sql`
4. Copy **entire contents** (Ctrl+A, Ctrl+C)
5. Paste into Supabase SQL Editor
6. Click **Run** (or press Ctrl+Enter)
7. Wait for: **"Success. No rows returned"**

### 2.2 Verify Tables Created

1. Click **Table Editor** (left sidebar)
2. You should see these 17 tables:

**Core Tables:**
- ✅ `profiles` - User profiles with roles
- ✅ `categories` - Product categories
- ✅ `products` - Product catalog
- ✅ `product_images` - Product photos
- ✅ `product_specifications` - Product specs
- ✅ `product_variants` - Product variations

**E-commerce Tables:**
- ✅ `orders` - Customer orders
- ✅ `order_items` - Order line items
- ✅ `cart_items` - Shopping cart
- ✅ `addresses` - Delivery addresses
- ✅ `coupons` - Discount coupons
- ✅ `reviews` - Product reviews
- ✅ `wishlists` - Customer wishlists

**System Tables:**
- ✅ `banners` - Homepage banners
- ✅ `notifications` - User notifications
- ✅ `payment_events` - Payment logs
- ✅ `stock_notifications` - Stock alerts
- ✅ `site_settings` - Site configuration

### 2.3 Verify RLS Policies

1. Click **Authentication** → **Policies**
2. You should see policies for each table
3. Example policies:
   - "Users read own profile"
   - "Admins read all profiles"
   - "Public read active products"
   - "Users manage own cart"

### 2.4 Verify Functions

1. Go to **Database** → **Functions**
2. You should see these functions:
   - `generate_order_number()` - Creates unique order IDs
   - `get_today_revenue()` - Calculates daily revenue
   - `get_low_stock_count()` - Counts low stock items
   - `get_revenue_last_30_days()` - Revenue analytics
   - `get_top_products_by_units()` - Best sellers
   - `decrement_stock()` - Reduces stock on order
   - `increment_stock()` - Restores stock on cancel
   - `update_product_rating()` - Updates ratings
   - `prevent_role_change()` - Security function

---

## Step 3: Set Up Profile Auto-Creation (5 minutes)

This ensures every new user automatically gets a profile.

### 3.1 Create the Function

1. Go to **SQL Editor**
2. Click **New query**
3. Copy and paste this:

```sql
-- Create function to auto-create profile on signup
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
```

4. Click **Run**

### 3.2 Create the Trigger

1. Go to **Database** → **Triggers**
2. Click **Create a new trigger**
3. Fill in:

```
Name: on_auth_user_created
Table: auth.users
Events: Insert
Type: After
Orientation: Row
Function: public.handle_new_user()
```

4. Click **Confirm**

### 3.3 Verify Trigger

Run this query in SQL Editor:

```sql
-- Check if trigger exists
SELECT trigger_name, event_manipulation, event_object_table, action_statement
FROM information_schema.triggers
WHERE trigger_name = 'on_auth_user_created';
```

You should see 1 row returned.

---

## Step 4: Configure Authentication (5 minutes)

### 4.1 Enable Email Provider

1. Go to **Authentication** → **Providers**
2. Find **Email** provider
3. Toggle **Enable Email provider** to ON
4. Configure:
   - ✅ **Confirm email**: ON (recommended)
   - ✅ **Secure email change**: ON
   - ✅ **Secure password change**: ON
5. Click **Save**

### 4.2 Configure URL Settings

1. Go to **Authentication** → **URL Configuration**
2. Set these URLs:

**For Local Development:**
```
Site URL: http://localhost:3000
Redirect URLs:
  - http://localhost:3000/**
  - http://localhost:3000/auth/callback
```

**For Production (update after deployment):**
```
Site URL: https://your-domain.com
Redirect URLs:
  - https://your-domain.com/**
  - https://your-domain.com/auth/callback
```

3. Click **Save**

### 4.3 Customize Email Templates (Optional)

1. Go to **Authentication** → **Email Templates**
2. Customize these templates:
   - **Confirm signup** - Welcome email
   - **Magic Link** - Passwordless login
   - **Change Email Address** - Email change confirmation
   - **Reset Password** - Password reset

---

## Step 5: Set Up Storage (5 minutes)

### 5.1 Create Storage Bucket

1. Click **Storage** (left sidebar)
2. Click **New bucket**
3. Fill in:

```
Name: product-images
Public bucket: ON (toggle to green)
File size limit: 5242880 (5MB)
Allowed MIME types: (leave empty for all images)
```

4. Click **Create bucket**

### 5.2 Create Folder Structure

Inside `product-images` bucket, create these folders:

1. Click **Create folder**
2. Create:
   - `products/` - Product images
   - `categories/` - Category images
   - `banners/` - Homepage banners
   - `temp/` - Temporary uploads

### 5.3 Set Up Storage Policies

1. Go to **Storage** → **Policies**
2. Select `product-images` bucket
3. Click **New Policy**

**Policy 1: Public Read Access**
```sql
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING ( bucket_id = 'product-images' );
```

**Policy 2: Authenticated Upload**
```sql
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'product-images' 
  AND auth.role() = 'authenticated'
);
```

**Policy 3: Admin Delete**
```sql
CREATE POLICY "Admins can delete"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'product-images'
  AND EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'manager')
  )
);
```

### 5.4 Test Storage

1. Click on `product-images` bucket
2. Click **Upload file**
3. Upload a test image
4. Click on the image
5. Click **Get URL**
6. Copy URL and open in browser
7. If image displays, storage is working! ✅
8. Delete the test image

---

## Step 6: Environment Variables (2 minutes)

### 6.1 Update .env.local

In your project root, update `.env.local`:

```bash
# Supabase (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Razorpay (Optional - add later)
# NEXT_PUBLIC_RAZORPAY_KEY_ID=
# RAZORPAY_KEY_SECRET=
# RAZORPAY_WEBHOOK_SECRET=

# Other services (Optional)
# UPSTASH_REDIS_REST_URL=
# UPSTASH_REDIS_REST_TOKEN=
# RESEND_API_KEY=
```

### 6.2 Verify Connection

Run your dev server:

```bash
npm run dev
```

Visit http://localhost:3000

If the site loads without Supabase errors, connection is working! ✅

---

## Step 7: Create First Admin User (5 minutes)

### 7.1 Register Account

1. On your website, click **Login** → **Register**
2. Fill in:
   - Full Name: Your name
   - Email: Your business email
   - Password: Strong password
3. Click **Register**
4. Check email and verify

### 7.2 Make Yourself Admin

**Option A: Via Table Editor**

1. Go to Supabase Dashboard
2. **Table Editor** → **profiles**
3. Find your user (search by email)
4. Click on `role` field
5. Change from `customer` to `admin`
6. Press Enter to save

**Option B: Via SQL**

```sql
-- Update your role to admin
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'your-email@example.com';

-- Verify
SELECT id, email, full_name, role 
FROM profiles 
WHERE email = 'your-email@example.com';
```

### 7.3 Test Admin Access

1. Log out and log back in
2. Visit: http://localhost:3000/admin
3. You should see admin dashboard! ✅

---

## ✅ Verification Checklist

Before proceeding to deployment, verify:

### Database
- [ ] 17+ tables created
- [ ] RLS policies active
- [ ] Functions created
- [ ] Triggers working
- [ ] Site settings populated

### Authentication
- [ ] Email provider enabled
- [ ] URL configuration set
- [ ] Can register new user
- [ ] Email verification works
- [ ] Profile auto-created on signup

### Storage
- [ ] `product-images` bucket created
- [ ] Bucket is public
- [ ] Folders created
- [ ] Policies set up
- [ ] Can upload images
- [ ] Images accessible via URL

### Admin Access
- [ ] Admin user created
- [ ] Role set to 'admin'
- [ ] Can access `/admin`
- [ ] Dashboard loads

### Environment
- [ ] `.env.local` updated
- [ ] All credentials saved
- [ ] Dev server connects
- [ ] No Supabase errors

---

## 🔧 Troubleshooting

### "Failed to fetch" errors

**Problem**: Can't connect to Supabase  
**Solution**:
- Check `NEXT_PUBLIC_SUPABASE_URL` is correct
- Check `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct
- Restart dev server after changing .env

### "Row Level Security" errors

**Problem**: Can't read/write data  
**Solution**:
- Verify RLS policies are created
- Check user is authenticated
- For admin operations, verify role is 'admin'

### Profile not created on signup

**Problem**: New users don't get profiles  
**Solution**:
- Verify trigger `on_auth_user_created` exists
- Check function `handle_new_user()` exists
- Test by registering a new user
- Check profiles table for new entry

### Images not loading

**Problem**: Uploaded images return 404  
**Solution**:
- Verify bucket is public
- Check storage policies
- Verify image URL format
- Test URL in browser directly

### Can't access admin panel

**Problem**: Redirected from `/admin`  
**Solution**:
- Verify role is 'admin' in profiles table
- Log out and log back in
- Clear browser cookies
- Check middleware is working

---

## 📊 Supabase Free Tier Limits

Your free tier includes:

- **Database**: 500MB
- **Storage**: 1GB
- **Bandwidth**: 2GB/month
- **Monthly Active Users**: 50,000
- **API Requests**: Unlimited

**When to Upgrade:**
- Database > 500MB
- Storage > 1GB
- Bandwidth > 2GB/month
- Need more than 2 projects

**Pro Plan**: $25/month (~₹2,000/month)
- 8GB database
- 100GB storage
- 200GB bandwidth
- Daily backups
- Priority support

---

## 🔐 Security Best Practices

### DO:
✅ Use RLS policies on all tables  
✅ Keep service_role key secret  
✅ Use HTTPS in production  
✅ Enable email confirmation  
✅ Use strong database password  
✅ Regularly backup database  
✅ Monitor usage and logs  

### DON'T:
❌ Commit .env.local to git  
❌ Expose service_role key to frontend  
❌ Disable RLS policies  
❌ Use weak passwords  
❌ Share admin credentials  
❌ Skip email verification  

---

## 📚 Useful SQL Queries

### Check Database Size
```sql
SELECT 
  pg_size_pretty(pg_database_size(current_database())) as size;
```

### Count Records in All Tables
```sql
SELECT 
  schemaname,
  tablename,
  n_live_tup as row_count
FROM pg_stat_user_tables
ORDER BY n_live_tup DESC;
```

### List All Admin Users
```sql
SELECT id, email, full_name, role, created_at
FROM profiles
WHERE role IN ('admin', 'manager')
ORDER BY created_at;
```

### Check Storage Usage
```sql
SELECT 
  bucket_id,
  COUNT(*) as file_count,
  pg_size_pretty(SUM(metadata->>'size')::bigint) as total_size
FROM storage.objects
GROUP BY bucket_id;
```

### Recent Orders
```sql
SELECT 
  order_number,
  total_amount,
  status,
  payment_status,
  created_at
FROM orders
ORDER BY created_at DESC
LIMIT 10;
```

---

## 🆘 Support Resources

### Documentation
- Supabase Docs: https://supabase.com/docs
- Supabase Auth: https://supabase.com/docs/guides/auth
- Supabase Storage: https://supabase.com/docs/guides/storage
- RLS Policies: https://supabase.com/docs/guides/auth/row-level-security

### Community
- Supabase Discord: https://discord.supabase.com
- GitHub Discussions: https://github.com/supabase/supabase/discussions
- Stack Overflow: Tag `supabase`

### Your Project Files
- `supabase/schema.sql` - Complete database schema
- `supabase/fix-profile-creation.sql` - Profile trigger
- `COMPLETE_DEPLOYMENT_GUIDE.md` - Full deployment guide
- `ARCHITECTURE_EXPLAINED.md` - System architecture

---

## ✅ You're Done!

Your Supabase setup is complete! You now have:

✅ Production-ready database  
✅ Secure authentication  
✅ Image storage  
✅ Admin access  
✅ RLS security  
✅ Auto-profile creation  

**Next Steps:**
1. Add your products (see deployment guide)
2. Upload product images
3. Test all features locally
4. Deploy to production (Vercel)

---

**Setup Complete!** 🎉

**Questions?** Check the troubleshooting section or other documentation files.

---

**Last Updated**: May 2, 2026  
**Version**: 1.0  
**Status**: Production Ready ✅
