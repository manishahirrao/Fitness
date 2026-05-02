# Supabase Files - Production Guide
## Which Files Are Essential for Production?

**Last Updated**: April 29, 2026  
**Status**: Production-Ready ✅

---

## 📁 Files in `/supabase` Folder

```
supabase/
├── schema.sql                    ✅ CRITICAL - MUST RUN
├── seed-data-quick-start.sql     ⚠️  OPTIONAL - For testing/demo
├── seed-data-template.sql        ⚠️  OPTIONAL - Template only
└── PRODUCTION_GUIDE.md           📖 This file
```

---

## ✅ CRITICAL: `schema.sql`

### What It Does
Creates the complete database structure for your e-commerce platform:
- **17 tables** (products, orders, users, etc.)
- **Row Level Security (RLS)** policies for data protection
- **Indexes** for fast queries
- **Functions** for business logic
- **Triggers** for automatic updates

### When to Run
**ALWAYS** - This is the foundation of your entire application!

### How to Run
1. Open Supabase Dashboard
2. Go to **SQL Editor**
3. Copy entire contents of `schema.sql`
4. Paste and click **Run**
5. Wait for "Success" message

### Production Checklist
- ✅ Run in development environment first
- ✅ Test all features work correctly
- ✅ Run in production Supabase project
- ✅ Verify all tables created successfully
- ✅ Test RLS policies work (users can't access other users' data)

### What Happens If You Don't Run It?
❌ **Website will NOT work at all!**
- No database tables
- All API calls will fail
- Users can't login, browse products, or checkout

---

## ⚠️ OPTIONAL: `seed-data-quick-start.sql`

### What It Does
Adds sample data to your database:
- **5 categories** (Dumbbells, Yoga Mats, etc.)
- **12 products** with descriptions and prices
- **Product images** (using free Unsplash URLs)
- **3 homepage banners**
- **4 sample coupons**

### When to Run
**OPTIONAL** - Choose based on your situation:

#### ✅ Run It If:
- You want to test the website immediately
- You need demo data for development
- You want to see how the website looks with products
- You're building a prototype/MVP
- You want sample data to understand the structure

#### ❌ Don't Run It If:
- You have your own real products ready
- You're launching to real customers
- You want to start with a clean database
- You'll add products via admin panel

### How to Run
1. **AFTER** running `schema.sql`
2. Open Supabase Dashboard → SQL Editor
3. Copy entire contents of `seed-data-quick-start.sql`
4. Paste and click **Run**
5. Visit your website - you'll see products!

### Production Decision
**For Production Launch**: ❌ **DO NOT RUN**
- Use admin panel to add real products
- Upload real product images to Supabase Storage
- Create real categories and banners
- Set up real coupons

**For Testing/Demo**: ✅ **RUN IT**
- Quick way to see the website working
- Good for showing to stakeholders
- Helps understand data structure
- Can delete sample data later

---

## 📝 TEMPLATE: `seed-data-template.sql`

### What It Does
Provides a **template** showing how to structure your real product data.

### When to Use
**NEVER RUN DIRECTLY** - This is a reference template only!

#### Use It As:
- **Reference** for adding your own products
- **Guide** for data structure
- **Example** of how to write SQL inserts
- **Template** to copy and modify

### How to Use
1. **Copy** the template
2. **Replace** placeholder URLs with your real image URLs
3. **Modify** product names, prices, descriptions
4. **Add** your own products following the same pattern
5. **Save** as a new file (e.g., `my-products.sql`)
6. **Run** your custom file in Supabase

### Don't Run Because
- Contains placeholder URLs (`YOUR-R2-DOMAIN`)
- Meant as a template, not actual data
- You need to customize it first

---

## 🚀 Production Deployment Checklist

### Phase 1: Database Setup (CRITICAL)

#### Step 1: Create Production Supabase Project
- [ ] Go to [supabase.com](https://supabase.com)
- [ ] Create new project
- [ ] Choose **Mumbai** region (closest to India)
- [ ] Choose **Free** tier (₹0/month)
- [ ] Wait 2-3 minutes for project creation
- [ ] Save project URL and keys

#### Step 2: Run Schema (MUST DO)
- [ ] Open Supabase Dashboard
- [ ] Go to **SQL Editor**
- [ ] Copy `schema.sql` contents
- [ ] Paste and click **Run**
- [ ] Verify success message
- [ ] Check **Table Editor** - should see 17 tables

#### Step 3: Verify Database Structure
- [ ] Check all tables exist:
  - [ ] profiles
  - [ ] categories
  - [ ] products
  - [ ] product_images
  - [ ] orders
  - [ ] order_items
  - [ ] cart_items
  - [ ] wishlists
  - [ ] addresses
  - [ ] coupons
  - [ ] reviews
  - [ ] banners
  - [ ] notifications
  - [ ] payment_events
  - [ ] site_settings
  - [ ] stock_notifications
  - [ ] product_specifications
- [ ] Verify RLS is enabled (green shield icon)
- [ ] Test site_settings has default values

---

### Phase 2: Storage Setup (CRITICAL)

#### Step 1: Create Storage Bucket
- [ ] Go to **Storage** in Supabase Dashboard
- [ ] Click **New bucket**
- [ ] Name: `product-images`
- [ ] Public: **Yes** (toggle ON)
- [ ] File size limit: `5MB`
- [ ] Click **Create bucket**

#### Step 2: Test Storage
- [ ] Upload a test image
- [ ] Get public URL
- [ ] Open URL in browser
- [ ] Verify image displays
- [ ] Delete test image

---

### Phase 3: Environment Variables (CRITICAL)

#### Step 1: Get Supabase Credentials
- [ ] Go to **Project Settings** → **API**
- [ ] Copy **Project URL**
- [ ] Copy **anon public** key
- [ ] Copy **service_role** key (keep secret!)

#### Step 2: Update `.env.local`
```bash
# Copy .env.local.example to .env.local
cp .env.local.example .env.local

# Edit .env.local and add:
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

#### Step 3: Verify Connection
- [ ] Run `npm run dev`
- [ ] Check console for errors
- [ ] Visit http://localhost:3000
- [ ] No Supabase connection errors

---

### Phase 4: Initial Data (CHOOSE ONE)

#### Option A: Sample Data (For Testing)
- [ ] Run `seed-data-quick-start.sql`
- [ ] Verify products appear on website
- [ ] Test browsing, cart, checkout
- [ ] **Later**: Delete sample data before launch

#### Option B: Real Data (For Production)
- [ ] Create categories via admin panel
- [ ] Upload product images to Supabase Storage
- [ ] Add products via admin panel
- [ ] Create homepage banners
- [ ] Set up real coupons

---

### Phase 5: Admin User Setup (CRITICAL)

#### Step 1: Create Admin Account
- [ ] Visit your website
- [ ] Click **Register**
- [ ] Create account with your email
- [ ] Verify email (check inbox)

#### Step 2: Set Admin Role
- [ ] Go to Supabase Dashboard
- [ ] Go to **Table Editor** → **profiles**
- [ ] Find your user row
- [ ] Change `role` from `customer` to `admin`
- [ ] Click **Save**

#### Step 3: Test Admin Access
- [ ] Login to your website
- [ ] Visit `/admin`
- [ ] Should see admin dashboard
- [ ] If redirected, check role was saved

---

### Phase 6: Production Deployment (CRITICAL)

#### Step 1: Deploy to Vercel
- [ ] Push code to GitHub
- [ ] Go to [vercel.com](https://vercel.com)
- [ ] Import GitHub repository
- [ ] Add environment variables:
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`
  - [ ] `NEXT_PUBLIC_SITE_URL` (your domain)
- [ ] Click **Deploy**
- [ ] Wait 2-3 minutes

#### Step 2: Configure Domain
- [ ] Add custom domain in Vercel
- [ ] Update DNS records
- [ ] Wait for SSL certificate
- [ ] Test HTTPS works

#### Step 3: Update Supabase Settings
- [ ] Go to Supabase Dashboard
- [ ] Go to **Authentication** → **URL Configuration**
- [ ] Add your production domain to **Site URL**
- [ ] Add to **Redirect URLs**:
  - `https://yourdomain.com/auth/callback`
  - `https://yourdomain.com`

---

### Phase 7: Post-Deployment Verification

#### Test Critical Flows
- [ ] Homepage loads correctly
- [ ] Categories display
- [ ] Products display with images
- [ ] Product detail pages work
- [ ] Add to cart works
- [ ] Checkout flow works
- [ ] User registration works
- [ ] User login works
- [ ] Admin panel accessible
- [ ] Admin can view dashboard

#### Test Security
- [ ] Non-admin users can't access `/admin`
- [ ] Users can only see their own orders
- [ ] Users can only edit their own profile
- [ ] Guest users can browse products
- [ ] RLS policies working correctly

#### Performance Check
- [ ] Page load time < 3 seconds
- [ ] Images load quickly
- [ ] No console errors
- [ ] Mobile responsive
- [ ] Works on different browsers

---

## 📊 Production Data Strategy

### Recommended Approach

#### Week 1: Setup & Testing
1. ✅ Run `schema.sql` in production
2. ✅ Run `seed-data-quick-start.sql` for testing
3. ✅ Test all features thoroughly
4. ✅ Show to stakeholders

#### Week 2: Real Data Preparation
1. ✅ Prepare product images (compress to 500KB each)
2. ✅ Upload images to Supabase Storage
3. ✅ Create real categories
4. ✅ Add 5-10 real products via admin panel

#### Week 3: Data Migration
1. ✅ Delete sample data:
   ```sql
   DELETE FROM product_images;
   DELETE FROM products;
   DELETE FROM categories;
   DELETE FROM banners;
   ```
2. ✅ Add all real products
3. ✅ Create real banners
4. ✅ Set up real coupons

#### Week 4: Launch
1. ✅ Final testing
2. ✅ Announce launch
3. ✅ Monitor for issues

---

## 🔒 Security Best Practices

### Database Security
- ✅ **Never** share `service_role` key publicly
- ✅ **Always** use RLS policies (already configured)
- ✅ **Test** that users can't access other users' data
- ✅ **Monitor** Supabase logs for suspicious activity

### Environment Variables
- ✅ **Never** commit `.env.local` to Git
- ✅ **Use** Vercel environment variables for production
- ✅ **Rotate** keys if accidentally exposed
- ✅ **Keep** service_role key secret

### Admin Access
- ✅ **Only** give admin role to trusted users
- ✅ **Use** strong passwords for admin accounts
- ✅ **Enable** 2FA on Supabase account
- ✅ **Monitor** admin actions

---

## 📈 Scaling Considerations

### Free Tier Limits (Supabase)
- **Database**: 500MB (enough for 10,000+ products)
- **Storage**: 1GB (500-1000 product images)
- **Bandwidth**: 2GB/month
- **API Requests**: 50,000/month

### When to Upgrade
Upgrade to Supabase Pro (₹2,000/month) when:
- Database > 400MB
- Storage > 800MB
- Bandwidth > 1.5GB/month
- Need more than 50,000 API requests/month

### Optimization Tips
- ✅ Compress images before upload (target 500KB)
- ✅ Use WebP format (automatic with our code)
- ✅ Enable ISR for product pages (already configured)
- ✅ Monitor usage in Supabase Dashboard

---

## 🆘 Troubleshooting

### Problem: "relation does not exist"
**Cause**: Schema not run or incomplete  
**Solution**: Run `schema.sql` again

### Problem: "permission denied for table"
**Cause**: RLS policies blocking access  
**Solution**: Check user is logged in, verify RLS policies

### Problem: "No products showing on website"
**Cause**: No data in database  
**Solution**: Run `seed-data-quick-start.sql` or add products via admin

### Problem: "Can't access admin panel"
**Cause**: User role is not 'admin'  
**Solution**: Update role in profiles table

### Problem: "Images not loading"
**Cause**: Storage bucket not created or not public  
**Solution**: Create `product-images` bucket, make it public

---

## ✅ Summary

### MUST RUN in Production
1. ✅ `schema.sql` - **CRITICAL** - Creates database structure
2. ✅ Create `product-images` storage bucket
3. ✅ Set up environment variables
4. ✅ Create admin user and set role

### OPTIONAL in Production
1. ⚠️ `seed-data-quick-start.sql` - Only for testing/demo
2. ⚠️ `seed-data-template.sql` - Never run, use as reference

### Production Launch Checklist
- [ ] Schema deployed
- [ ] Storage bucket created
- [ ] Environment variables configured
- [ ] Admin user created
- [ ] Real products added
- [ ] Payment gateway configured
- [ ] Domain configured
- [ ] SSL certificate active
- [ ] All features tested
- [ ] Security verified

---

## 📚 Related Documentation

- **Setup Guide**: `SETUP_GUIDE_COMPLETE.md`
- **Architecture**: `ARCHITECTURE_EXPLAINED.md`
- **Storage Setup**: `SUPABASE_STORAGE_SETUP.md`
- **Production Audit**: `PRODUCTION_READINESS_AUDIT.md`
- **Quick Start**: `START_HERE.md`

---

**Status**: ✅ Production-Ready  
**Last Updated**: April 29, 2026  
**Maintained By**: Stuti Creation Fitness Team

**Questions?** Check the documentation or contact support.
