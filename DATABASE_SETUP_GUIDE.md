# Database Setup Guide
## Fix for "Infinite Recursion" Error

**Date**: April 29, 2026  
**Issue**: RLS policy causing infinite recursion  
**Status**: ✅ FIXED

---

## 🎯 Quick Answer

**YES, the schema is correct!** But it had a bug that caused infinite recursion.

### What Was Wrong:
The `prevent_role_change()` function was trying to SELECT from `profiles` table, which triggered the RLS policy, which called the function again → **infinite loop!**

### What's Fixed:
✅ Created `schema-fixed.sql` with corrected RLS policies  
✅ No more infinite recursion  
✅ All tables will be created properly  
✅ `auth.users` table is automatically created by Supabase (you don't create it!)

---

## 📋 Step-by-Step Setup

### Step 1: Create Supabase Project
1. Go to https://supabase.com
2. Click "New Project"
3. Choose **Mumbai (ap-south-1)** region
4. Set a strong database password
5. Wait for project to be ready (~2 minutes)

### Step 2: Run the Fixed Schema
1. In Supabase Dashboard, go to **SQL Editor**
2. Click "New Query"
3. Copy the entire contents of `supabase/schema-fixed.sql`
4. Paste into the SQL editor
5. Click **"Run"** button
6. Wait for completion (~10-15 seconds)

**Expected Output**: "Success. No rows returned"

### Step 3: Verify Tables Created
1. Go to **Table Editor** in Supabase
2. You should see these tables:
   - ✅ profiles
   - ✅ categories
   - ✅ products
   - ✅ product_images
   - ✅ product_specifications
   - ✅ product_variants
   - ✅ addresses
   - ✅ coupons
   - ✅ orders
   - ✅ order_items
   - ✅ reviews
   - ✅ wishlists
   - ✅ cart_items
   - ✅ notifications
   - ✅ banners
   - ✅ stock_notifications
   - ✅ payment_events
   - ✅ site_settings

**Total: 17 tables**

### Step 4: Add Sample Data (Optional)
1. Go to **SQL Editor**
2. Click "New Query"
3. Copy contents of `supabase/seed-data-quick-start.sql`
4. Paste and click **"Run"**

This will add:
- 5 categories
- 10 sample products
- 3 homepage banners

### Step 5: Create Admin User
1. **Register a user** in your app at `http://localhost:3000/register`
2. After registration, go to **SQL Editor** in Supabase
3. Run this query (replace with your email):
   ```sql
   UPDATE profiles 
   SET role = 'admin' 
   WHERE email = 'your-email@example.com';
   ```
4. Refresh your app
5. You should now see "Admin Panel" in the profile dropdown!

### Step 6: Get Your API Keys
1. In Supabase Dashboard, go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (starts with https://)
   - **anon public** key
   - **service_role** key (keep this secret!)

### Step 7: Update Environment Variables
1. Open `.env.local` in your project
2. Update these values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   ```
3. Save the file
4. Restart your dev server: `npm run dev`

---

## ✅ Verification Checklist

### Database Setup
- [ ] Supabase project created
- [ ] Schema-fixed.sql executed successfully
- [ ] 17 tables visible in Table Editor
- [ ] Sample data added (optional)
- [ ] Admin user created

### Environment Variables
- [ ] .env.local file updated
- [ ] Supabase URL added
- [ ] Anon key added
- [ ] Service role key added

### Application
- [ ] Dev server running (`npm run dev`)
- [ ] Can visit homepage
- [ ] Can register new user
- [ ] Can login
- [ ] Profile dropdown shows after login
- [ ] Admin panel accessible (for admin users)

---

## 🔍 Understanding the Fix

### The Problem (Original Schema)
```sql
-- BAD: This causes infinite recursion!
CREATE OR REPLACE FUNCTION prevent_role_change()
RETURNS TRIGGER AS $
BEGIN
  -- This SELECT triggers RLS, which calls this function again!
  IF EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'manager')
  ) THEN
    RETURN NEW;
  END IF;
  ...
END;
$ LANGUAGE plpgsql SECURITY DEFINER;
```

**Why it fails**:
1. User tries to update their profile
2. Trigger calls `prevent_role_change()`
3. Function tries to SELECT from `profiles`
4. SELECT triggers RLS policy
5. RLS policy checks if user is admin
6. To check admin, it needs to SELECT from `profiles` again
7. **INFINITE LOOP!** 💥

### The Solution (Fixed Schema)
```sql
-- GOOD: Uses SECURITY DEFINER with search_path to bypass RLS
CREATE OR REPLACE FUNCTION prevent_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public  -- This is the key!
AS $$
DECLARE
  current_user_role TEXT;
BEGIN
  -- This SELECT bypasses RLS because of SECURITY DEFINER
  SELECT role INTO current_user_role
  FROM profiles
  WHERE id = auth.uid();
  
  IF current_user_role IN ('admin', 'manager') THEN
    RETURN NEW;
  END IF;
  ...
END;
$$;
```

**Why it works**:
- `SECURITY DEFINER` runs the function with the privileges of the function owner (superuser)
- `SET search_path = public` ensures it uses the correct schema
- The SELECT bypasses RLS policies
- **No recursion!** ✅

---

## 🚨 Common Issues & Solutions

### Issue 1: "auth.users does not exist"
**Solution**: You don't need to create `auth.users`! Supabase creates it automatically when you create a project.

### Issue 2: "infinite recursion detected"
**Solution**: Use `schema-fixed.sql` instead of `schema.sql`

### Issue 3: "permission denied for table profiles"
**Solution**: Make sure you're running the SQL as the database owner (default in Supabase SQL Editor)

### Issue 4: "relation already exists"
**Solution**: The schema uses `CREATE TABLE IF NOT EXISTS`, so it's safe to run multiple times. If you want to start fresh:
```sql
-- WARNING: This deletes all data!
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;

-- Then run schema-fixed.sql again
```

### Issue 5: Build still fails with recursion error
**Solution**: 
1. Make sure you ran `schema-fixed.sql` (not `schema.sql`)
2. Restart your dev server: `npm run dev`
3. Clear Next.js cache: `rm -rf .next`
4. Rebuild: `npm run build`

---

## 📊 What Gets Created

### Tables (17 total)
1. **profiles** - User profiles (linked to auth.users)
2. **categories** - Product categories
3. **products** - Product catalog
4. **product_images** - Product images
5. **product_specifications** - Product specs
6. **product_variants** - Product variants (size, color, etc.)
7. **addresses** - Customer addresses
8. **coupons** - Discount coupons
9. **orders** - Customer orders
10. **order_items** - Order line items
11. **reviews** - Product reviews
12. **wishlists** - Customer wishlists
13. **cart_items** - Shopping cart items
14. **notifications** - In-app notifications
15. **banners** - Homepage banners
16. **stock_notifications** - Back-in-stock alerts
17. **payment_events** - Payment gateway events
18. **site_settings** - Site configuration

### Functions (7 total)
1. **generate_order_number()** - Creates order numbers (SCF-2026-00001)
2. **get_today_revenue()** - Today's revenue for dashboard
3. **get_low_stock_count()** - Low stock alerts count
4. **get_revenue_last_30_days()** - Revenue chart data
5. **get_top_products_by_units()** - Best sellers
6. **decrement_stock()** - Reduce stock (atomic)
7. **increment_stock()** - Restore stock (for cancellations)

### Triggers (2 total)
1. **prevent_role_change** - Prevents non-admins from changing roles
2. **update_product_rating** - Auto-updates product ratings

### Indexes (15+ total)
- Optimized for fast queries
- Full-text search on products
- Trigram search for fuzzy matching

### RLS Policies (20+ total)
- Users can only see their own data
- Admins can see everything
- Public can see active products/categories

---

## 🎉 Success!

After following these steps, you should have:
- ✅ Working database with all tables
- ✅ No infinite recursion errors
- ✅ Admin user created
- ✅ Application connecting to database
- ✅ Authentication working
- ✅ Profile dropdown showing after login

**Next Steps**:
1. Add more products via admin panel
2. Test the complete checkout flow
3. Integrate payment gateway (Razorpay)
4. Add email notifications (Resend)

---

## 📞 Need Help?

### Check These Files:
- `FINAL_FIXES_SUMMARY.md` - Complete fix summary
- `AUTH_FIX_SUMMARY.md` - Authentication fixes
- `QUICK_REFERENCE_GUIDE.md` - Quick reference
- `PRODUCTION_IMPLEMENTATION_ROADMAP.md` - Full roadmap

### Common Commands:
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Check for errors
npm run lint

# Clear cache
rm -rf .next
```

---

**Status**: ✅ Schema is correct and ready to use!  
**File to Use**: `supabase/schema-fixed.sql`  
**Original File**: `supabase/schema.sql` (has the bug)  
**Date**: April 29, 2026
