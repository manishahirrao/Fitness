# Production Launch Guide - Real Products
## Launch Your E-commerce Store with Real Products

**Target**: Production launch for real customers  
**Timeline**: 2-3 hours setup + product entry time  
**Cost**: ₹0/month (Free tier)

---

## 🎯 Your Situation

✅ You have real products ready  
✅ You want to launch for real customers  
✅ You need production-ready setup  
❌ You DON'T need sample/demo data

**This guide is for you!**

---

## 📋 What You'll Need

### Before Starting
- [ ] Product information (names, prices, descriptions)
- [ ] Product images (photos of your products)
- [ ] Category names
- [ ] Your business email
- [ ] Domain name (optional, can use Vercel domain first)

### Accounts to Create (All Free)
- [ ] Supabase account (database + storage)
- [ ] Vercel account (hosting)
- [ ] Razorpay account (payments) - can do later

---

## 🚀 Step-by-Step Production Setup

### STEP 1: Create Supabase Project (10 minutes)

#### 1.1 Sign Up for Supabase
1. Go to [supabase.com](https://supabase.com)
2. Click **Start your project**
3. Sign up with GitHub or email
4. Verify your email

#### 1.2 Create Production Project
1. Click **New Project**
2. Fill in details:
   - **Name**: `stuti-creation-fitness-prod`
   - **Database Password**: Create a strong password (save it!)
   - **Region**: **Mumbai** (closest to India)
   - **Pricing Plan**: **Free** (₹0/month)
3. Click **Create new project**
4. Wait 2-3 minutes for setup

#### 1.3 Save Your Credentials
1. Go to **Project Settings** → **API**
2. Copy and save these (you'll need them):
   ```
   Project URL: https://xxxxx.supabase.co
   anon public key: eyJhbGc...
   service_role key: eyJhbGc... (keep secret!)
   ```

---

### STEP 2: Set Up Database (5 minutes)

#### 2.1 Run Database Schema
1. In Supabase Dashboard, click **SQL Editor** (left sidebar)
2. Click **New query**
3. Open your local file: `D:\Fitness\stuti-creation-fitness\supabase\schema.sql`
4. Copy **entire contents** (Ctrl+A, Ctrl+C)
5. Paste into Supabase SQL Editor
6. Click **Run** (or press Ctrl+Enter)
7. Wait for success message: "Success. No rows returned"

#### 2.2 Verify Database Created
1. Click **Table Editor** (left sidebar)
2. You should see 17 tables:
   - profiles
   - categories
   - products
   - product_images
   - orders
   - order_items
   - cart_items
   - wishlists
   - addresses
   - coupons
   - reviews
   - banners
   - notifications
   - payment_events
   - site_settings
   - stock_notifications
   - product_specifications

✅ If you see all tables, database is ready!

---

### STEP 3: Set Up Image Storage (3 minutes)

#### 3.1 Create Storage Bucket
1. In Supabase Dashboard, click **Storage** (left sidebar)
2. Click **New bucket**
3. Fill in:
   - **Name**: `product-images`
   - **Public bucket**: Toggle **ON** (important!)
   - **File size limit**: `5242880` (5MB)
4. Click **Create bucket**

#### 3.2 Test Storage
1. Click on `product-images` bucket
2. Click **Upload file**
3. Upload any test image from your computer
4. Click on the uploaded image
5. Click **Get URL**
6. Copy URL and open in browser
7. If image displays, storage is working! ✅
8. Delete the test image

---

### STEP 4: Configure Local Environment (5 minutes)

#### 4.1 Update Environment Variables
1. Open your project folder: `D:\Fitness\stuti-creation-fitness`
2. Copy `.env.local.example` to `.env.local`
3. Open `.env.local` in text editor
4. Update with your Supabase credentials:

```bash
# Supabase (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Razorpay (Add later when ready for payments)
# NEXT_PUBLIC_RAZORPAY_KEY_ID=
# RAZORPAY_KEY_SECRET=
# RAZORPAY_WEBHOOK_SECRET=

# Other services (Optional - can add later)
# UPSTASH_REDIS_REST_URL=
# UPSTASH_REDIS_REST_TOKEN=
# RESEND_API_KEY=
```

5. Save the file

#### 4.2 Test Local Connection
1. Open terminal in project folder
2. Run: `npm install` (if not done already)
3. Run: `npm run dev`
4. Open browser: http://localhost:3000
5. Website should load (empty, no products yet)
6. Check console - no Supabase errors

✅ If website loads without errors, connection works!

---

### STEP 5: Create Admin Account (5 minutes)

#### 5.1 Register Your Account
1. On your website (http://localhost:3000)
2. Click **Login** → **Register**
3. Fill in:
   - **Full Name**: Your name
   - **Email**: Your business email
   - **Password**: Strong password
4. Click **Register**
5. Check your email inbox
6. Click verification link in email

#### 5.2 Set Admin Role
1. Go back to Supabase Dashboard
2. Click **Table Editor** → **profiles**
3. Find your user row (your email)
4. Click on the `role` field
5. Change from `customer` to `admin`
6. Press Enter to save

#### 5.3 Test Admin Access
1. Go back to your website
2. Login with your credentials
3. Visit: http://localhost:3000/admin
4. You should see the admin dashboard! ✅

---

### STEP 6: Add Your Real Products (Time varies)

Now you'll add your actual products through the admin panel.

#### 6.1 Prepare Product Images
Before adding products, prepare your images:

1. **Resize images** (recommended):
   - Product images: 800x800px to 1200x1200px
   - Use free tools: [Squoosh.app](https://squoosh.app) or [TinyPNG.com](https://tinypng.com)

2. **Compress images**:
   - Target: 500KB - 1MB per image
   - This saves storage and loads faster

3. **Organize images**:
   - Create folders: `dumbbells/`, `yoga-mats/`, etc.
   - Name clearly: `5kg-dumbbell-front.jpg`, `5kg-dumbbell-side.jpg`

#### 6.2 Upload Images to Supabase Storage

**Option A: Via Supabase Dashboard (Easier for now)**
1. Go to Supabase Dashboard → **Storage** → `product-images`
2. Create folders:
   - Click **Create folder** → Name: `products`
   - Inside `products`, create: `dumbbells`, `yoga-mats`, etc.
3. Upload images:
   - Click on a folder (e.g., `dumbbells`)
   - Click **Upload file**
   - Select multiple images
   - Click **Upload**
4. Get image URLs:
   - Click on an image
   - Click **Get URL**
   - Copy URL (you'll use this when adding products)
   - Format: `https://xxxxx.supabase.co/storage/v1/object/public/product-images/products/dumbbells/image.jpg`

**Option B: Via Admin Panel (Coming Soon)**
- Admin product CRUD is not yet implemented
- For now, use Supabase Dashboard to upload
- Later, you can upload directly from admin panel

#### 6.3 Add Categories

Since admin category management isn't built yet, add via SQL:

1. Go to Supabase Dashboard → **SQL Editor**
2. Run this query (modify with your categories):

```sql
INSERT INTO categories (name, slug, description, image_url, is_active, display_order) VALUES
('Dumbbells', 'dumbbells', 'Premium quality dumbbells for strength training', 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/categories/dumbbells.jpg', true, 1),
('Yoga Mats', 'yoga-mats', 'Comfortable and durable yoga mats', 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/categories/yoga-mats.jpg', true, 2),
('Resistance Bands', 'resistance-bands', 'Versatile resistance bands for all fitness levels', 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/categories/resistance-bands.jpg', true, 3);
```

3. Replace URLs with your actual image URLs
4. Add more categories as needed

#### 6.4 Add Products

Since admin product CRUD isn't built yet, add via SQL:

1. Go to Supabase Dashboard → **SQL Editor**
2. Use this template for each product:

```sql
-- Add a product
INSERT INTO products (
  sku, name, slug, category_id, brand,
  short_description, description,
  mrp, sell_price, cost_price,
  stock_quantity, low_stock_threshold,
  weight_grams, hsn_code, gst_percent,
  is_active, is_featured, is_best_seller
) VALUES (
  'DB-5KG-001',                           -- SKU (unique code)
  '5kg Dumbbell Set (Pair)',              -- Product name
  '5kg-dumbbell-set',                     -- URL slug (lowercase, hyphens)
  1,                                       -- Category ID (1 = Dumbbells)
  'FitPro',                                -- Brand name
  'Premium rubber-coated 5kg dumbbell set', -- Short description
  '<p>High-quality rubber-coated dumbbells with ergonomic grip.</p><ul><li>Rubber coating prevents floor damage</li><li>Ergonomic grip</li><li>Sold as a pair</li></ul>', -- Full description (HTML)
  1999,                                    -- MRP (original price)
  1499,                                    -- Sell price (your price)
  800,                                     -- Cost price (what you paid)
  50,                                      -- Stock quantity
  10,                                      -- Low stock alert threshold
  10000,                                   -- Weight in grams (10kg = 10000g)
  '95069990',                              -- HSN code for fitness equipment
  18,                                      -- GST percentage
  true,                                    -- Is active (visible on website)
  true,                                    -- Is featured (show on homepage)
  true                                     -- Is best seller (show badge)
);

-- Add product images (get the product_id from above)
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(1, 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/products/dumbbells/5kg-front.jpg', '5kg Dumbbell Set - Front View', true, 1),
(1, 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/products/dumbbells/5kg-side.jpg', '5kg Dumbbell Set - Side View', false, 2);

-- Add product specifications (optional)
INSERT INTO product_specifications (product_id, spec_key, spec_value, display_order) VALUES
(1, 'Weight per Dumbbell', '5kg', 1),
(1, 'Material', 'Cast Iron with Rubber Coating', 2),
(1, 'Sold As', 'Pair (2 pieces)', 3),
(1, 'Warranty', '6 Months', 4);
```

3. **Important**: 
   - Replace `product_id` with actual ID (check Table Editor → products)
   - Replace image URLs with your actual URLs
   - Repeat for each product

#### 6.5 Quick Reference: Category IDs

After adding categories, check their IDs:
1. Go to **Table Editor** → **categories**
2. Note the `id` for each category
3. Use these IDs when adding products

Example:
- Dumbbells = 1
- Yoga Mats = 2
- Resistance Bands = 3

---

### STEP 7: Add Homepage Banners (Optional, 10 minutes)

1. Prepare banner images:
   - Desktop: 1920x600px
   - Mobile: 800x600px
   - Compress to < 500KB

2. Upload to Supabase Storage:
   - Create folder: `banners`
   - Upload banner images

3. Add banners via SQL:

```sql
INSERT INTO banners (title, image_url, mobile_image_url, link, is_active, display_order) VALUES
('Welcome to Stuti Creation Fitness', 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/banners/banner1-desktop.jpg', 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/banners/banner1-mobile.jpg', '/products', true, 1),
('Free Delivery Above ₹499', 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/banners/banner2-desktop.jpg', 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/banners/banner2-mobile.jpg', '/products', true, 2);
```

---

### STEP 8: Test Everything Locally (15 minutes)

#### 8.1 Test Customer Features
- [ ] Homepage loads with banners
- [ ] Categories display
- [ ] Products display with images
- [ ] Click on product → detail page loads
- [ ] Add to cart works
- [ ] Cart page shows items
- [ ] Checkout flow works (3 steps)
- [ ] Can create account
- [ ] Can login
- [ ] Can view orders (empty for now)

#### 8.2 Test Admin Features
- [ ] Can access `/admin`
- [ ] Dashboard shows stats
- [ ] Products list shows your products
- [ ] Can view product details

#### 8.3 Fix Any Issues
- Images not loading? Check URLs and bucket is public
- Products not showing? Check `is_active = true`
- Can't access admin? Check role is 'admin'

---

### STEP 9: Deploy to Production (20 minutes)

#### 9.1 Push Code to GitHub
1. Create GitHub account (if you don't have)
2. Create new repository: `stuti-creation-fitness`
3. In your project folder, run:

```bash
git init
git add .
git commit -m "Initial commit - Production ready"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/stuti-creation-fitness.git
git push -u origin main
```

#### 9.2 Deploy to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click **Add New** → **Project**
4. Import your GitHub repository
5. Configure:
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `stuti-creation-fitness`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

6. Add **Environment Variables**:
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = your_anon_key
   SUPABASE_SERVICE_ROLE_KEY = your_service_role_key
   NEXT_PUBLIC_SITE_URL = https://your-project.vercel.app
   ```

7. Click **Deploy**
8. Wait 2-3 minutes
9. Your site is live! 🎉

#### 9.3 Update Supabase Settings
1. Go to Supabase Dashboard
2. Go to **Authentication** → **URL Configuration**
3. Add your Vercel URL:
   - **Site URL**: `https://your-project.vercel.app`
   - **Redirect URLs**: 
     - `https://your-project.vercel.app/auth/callback`
     - `https://your-project.vercel.app`
4. Click **Save**

---

### STEP 10: Configure Custom Domain (Optional, 30 minutes)

#### 10.1 Buy Domain
1. Go to domain registrar (GoDaddy, Namecheap, etc.)
2. Buy domain: `stuticreationfitness.com` (₹1,000/year)

#### 10.2 Add Domain to Vercel
1. In Vercel project, go to **Settings** → **Domains**
2. Add your domain: `stuticreationfitness.com`
3. Add `www.stuticreationfitness.com`
4. Vercel will show DNS records to add

#### 10.3 Update DNS
1. Go to your domain registrar
2. Add DNS records shown by Vercel:
   - Type: `A`, Name: `@`, Value: `76.76.21.21`
   - Type: `CNAME`, Name: `www`, Value: `cname.vercel-dns.com`
3. Save DNS records
4. Wait 10-60 minutes for propagation

#### 10.4 Update Environment Variables
1. In Vercel, update `NEXT_PUBLIC_SITE_URL`:
   ```
   NEXT_PUBLIC_SITE_URL = https://stuticreationfitness.com
   ```
2. Redeploy

#### 10.5 Update Supabase
1. Update **Site URL** to your domain
2. Update **Redirect URLs** to your domain

---

### STEP 11: Set Up Payments (When Ready)

#### 11.1 Create Razorpay Account
1. Go to [razorpay.com](https://razorpay.com)
2. Sign up for business account
3. Complete KYC verification
4. Get API keys from Dashboard

#### 11.2 Add Razorpay Keys
1. In Vercel, add environment variables:
   ```
   NEXT_PUBLIC_RAZORPAY_KEY_ID = rzp_live_xxxxx
   RAZORPAY_KEY_SECRET = your_secret_key
   ```
2. Redeploy

#### 11.3 Test Payments
1. Place test order
2. Complete payment
3. Verify order created
4. Check Razorpay dashboard

---

## ✅ Production Launch Checklist

### Pre-Launch
- [ ] Database schema deployed
- [ ] Storage bucket created
- [ ] Admin account created
- [ ] All categories added
- [ ] All products added with images
- [ ] Homepage banners added
- [ ] Tested all features locally
- [ ] Code pushed to GitHub
- [ ] Deployed to Vercel
- [ ] Custom domain configured (optional)
- [ ] SSL certificate active

### Post-Launch
- [ ] Test website on mobile
- [ ] Test on different browsers
- [ ] Place test order
- [ ] Verify email notifications work
- [ ] Check admin dashboard
- [ ] Monitor Supabase usage
- [ ] Set up Razorpay (when ready)

---

## 📊 What You Have Now

### ✅ Working Features
- Complete e-commerce website
- Product catalog with images
- Shopping cart
- Checkout flow
- User accounts
- Order management
- Admin dashboard
- Mobile responsive
- SEO optimized
- Fast loading (ISR)

### ⚠️ To Be Built (Optional)
- Admin product CRUD (add/edit products via UI)
- Payment integration (Razorpay)
- Email notifications
- Advanced admin features

### 💡 Workaround for Now
- Add products via SQL (as shown above)
- Accept COD orders (no payment gateway needed)
- Manually process orders
- Later: Build admin CRUD when needed

---

## 💰 Costs

### Current (Free Tier)
- **Supabase**: ₹0/month
- **Vercel**: ₹0/month
- **Total**: ₹0/month

### When You Grow
- **Domain**: ₹1,000/year (₹83/month)
- **Razorpay**: 2% per transaction
- **Supabase Pro**: ₹2,000/month (when you exceed free tier)

---

## 🆘 Need Help?

### Common Issues

**Products not showing?**
- Check `is_active = true` in products table
- Verify category exists
- Check image URLs are correct

**Images not loading?**
- Verify bucket is public
- Check image URLs are correct
- Test URL in browser directly

**Can't access admin?**
- Verify role is 'admin' in profiles table
- Clear browser cache
- Try incognito mode

**Website not loading?**
- Check environment variables in Vercel
- Verify Supabase URL is correct
- Check Vercel deployment logs

---

## 🎉 You're Ready to Launch!

Your production e-commerce store is ready for real customers!

### Next Steps:
1. ✅ Follow this guide step by step
2. ✅ Add your real products
3. ✅ Test everything thoroughly
4. ✅ Deploy to production
5. ✅ Start selling! 🚀

### Timeline:
- **Setup**: 2-3 hours
- **Add Products**: Depends on quantity (1-2 hours for 10-20 products)
- **Testing**: 1 hour
- **Deployment**: 30 minutes
- **Total**: 4-6 hours to launch

---

**Good luck with your launch! 🎉**

**Questions?** Check other documentation files or create an issue.
