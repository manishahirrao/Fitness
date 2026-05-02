# Complete Setup Guide
## Get Your E-commerce Store Running in 30 Minutes

**Last Updated**: April 29, 2026  
**Difficulty**: Beginner-Friendly  
**Time Required**: 30-45 minutes

---

## 🎯 What You'll Achieve

By the end of this guide, you'll have:
- ✅ A fully functional e-commerce website
- ✅ 12 sample products with images
- ✅ 5 product categories
- ✅ Working cart and checkout
- ✅ Customer authentication
- ✅ Order management
- ✅ Production-ready database

---

## 📋 Prerequisites

Before you start, make sure you have:
- [ ] Node.js 20+ installed
- [ ] npm or yarn installed
- [ ] A web browser
- [ ] 30-45 minutes of time
- [ ] Internet connection

---

## 🚀 Step-by-Step Setup

### Step 1: Create Supabase Project (10 minutes)

#### 1.1 Sign Up for Supabase
1. Go to [supabase.com](https://supabase.com)
2. Click **Start your project**
3. Sign up with GitHub (recommended) or email
4. Verify your email if required

#### 1.2 Create New Project
1. Click **New Project**
2. Fill in the details:
   - **Name**: `stuti-creation-fitness`
   - **Database Password**: Generate a strong password (save it!)
   - **Region**: **Mumbai (ap-south-1)** ← IMPORTANT for India
   - **Pricing Plan**: **Free** (perfect for getting started)
3. Click **Create new project**
4. Wait 2-3 minutes for project to be ready

#### 1.3 Get Your API Keys
1. In your project dashboard, click **Settings** (gear icon)
2. Click **API** in the left sidebar
3. You'll see:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public key**: `eyJhbGc...` (long string)
   - **service_role key**: `eyJhbGc...` (long string)
4. **Keep this tab open** - you'll need these values!

---

### Step 2: Deploy Database Schema (5 minutes)

#### 2.1 Open SQL Editor
1. In Supabase dashboard, click **SQL Editor** in left sidebar
2. Click **New query**

#### 2.2 Run Schema Script
1. Open the file: `stuti-creation-fitness/supabase/schema.sql`
2. Copy ALL the content (Ctrl+A, Ctrl+C)
3. Paste into Supabase SQL Editor
4. Click **Run** (or press Ctrl+Enter)
5. Wait for "Success. No rows returned" message
6. You should see 17 tables created!

#### 2.3 Verify Tables Created
1. Click **Table Editor** in left sidebar
2. You should see tables like:
   - `profiles`
   - `categories`
   - `products`
   - `orders`
   - `cart_items`
   - etc.

---

### Step 3: Add Sample Data (5 minutes)

#### 3.1 Run Seed Data Script
1. Go back to **SQL Editor**
2. Click **New query**
3. Open the file: `stuti-creation-fitness/supabase/seed-data-quick-start.sql`
4. Copy ALL the content
5. Paste into Supabase SQL Editor
6. Click **Run**
7. Wait for success message

#### 3.2 Verify Data Inserted
1. Click **Table Editor**
2. Click on `categories` table
   - You should see 5 categories (Dumbbells, Yoga Mats, etc.)
3. Click on `products` table
   - You should see 12 products
4. Click on `product_images` table
   - You should see 12 image URLs

---

### Step 4: Configure Your Project (5 minutes)

#### 4.1 Create Environment File
1. In your project folder, find `.env.local.example`
2. Copy it and rename to `.env.local`
3. Open `.env.local` in a text editor

#### 4.2 Add Supabase Credentials
Replace the placeholder values with your actual Supabase credentials:

```env
# Supabase (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your-anon-key...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...your-service-role-key...

# Razorpay (Optional for now - can add later)
NEXT_PUBLIC_RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Cloudflare R2 (Optional for now - using Unsplash images)
CLOUDFLARE_R2_ENDPOINT=
CLOUDFLARE_R2_ACCESS_KEY_ID=
CLOUDFLARE_R2_SECRET_ACCESS_KEY=
CLOUDFLARE_R2_BUCKET=
CLOUDFLARE_R2_PUBLIC_URL=
NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_DOMAIN=

# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**Important**: Only the Supabase values are required for now!

#### 4.3 Save the File
- Save `.env.local`
- Make sure it's in the `stuti-creation-fitness` folder
- **Never commit this file to Git** (it's already in .gitignore)

---

### Step 5: Start Your Website (5 minutes)

#### 5.1 Install Dependencies
Open terminal in the `stuti-creation-fitness` folder:

```bash
cd stuti-creation-fitness
npm install
```

Wait for installation to complete (2-3 minutes).

#### 5.2 Start Development Server
```bash
npm run dev
```

You should see:
```
▲ Next.js 16.2.4
- Local:        http://localhost:3000
- Environments: .env.local

✓ Starting...
✓ Ready in 2.3s
```

#### 5.3 Open Your Website
1. Open your browser
2. Go to: **http://localhost:3000**
3. You should see your e-commerce website! 🎉

---

## ✅ Verification Checklist

### Homepage
- [ ] Hero banner carousel is visible
- [ ] "Shop by Category" section shows 5 categories
- [ ] "Featured Products" section shows products
- [ ] "Best Sellers" section shows products
- [ ] All images are loading

### Navigation
- [ ] Header shows logo, search bar, cart icon
- [ ] Footer shows links and information
- [ ] Mobile: bottom navigation bar visible

### Category Page
- [ ] Click on "Dumbbells" category
- [ ] Products are displayed in a grid
- [ ] Filter sidebar is visible (desktop)
- [ ] Sort dropdown works

### Product Page
- [ ] Click on any product
- [ ] Product images are displayed
- [ ] Price, description, specifications visible
- [ ] "Add to Cart" button works
- [ ] Cart badge updates when adding items

### Cart
- [ ] Click cart icon in header
- [ ] Cart drawer opens
- [ ] Added products are listed
- [ ] Quantity can be changed
- [ ] "Proceed to Checkout" button visible

### Checkout
- [ ] Click "Proceed to Checkout"
- [ ] Login/Register/Guest options visible
- [ ] Can proceed through checkout steps
- [ ] Order confirmation page shows after placing order

---

## 🎉 Success! What's Next?

### Immediate Next Steps
1. **Explore the website**
   - Browse categories
   - View products
   - Add items to cart
   - Try the checkout flow

2. **Create a test account**
   - Click "Register" in header
   - Create an account
   - Try logging in
   - View your account pages

3. **Test the features**
   - Add products to wishlist
   - Apply coupon codes (try: `WELCOME10`)
   - Place a test order
   - View order history

### Optional Enhancements

#### A. Set Up Cloudflare R2 (for real product images)
- Follow: `CLOUDFLARE_R2_SETUP.md`
- Upload your own product images
- Replace Unsplash URLs with R2 URLs

#### B. Set Up Payment Gateway (for real payments)
- Create Razorpay account
- Get API keys
- Add to `.env.local`
- Test with Razorpay test cards

#### C. Build Admin Panel (for managing products)
- This is the next major task
- Allows you to add/edit products
- Manage orders
- View analytics

---

## 🐛 Troubleshooting

### Problem: "Failed to fetch" errors

**Solution**:
1. Check `.env.local` has correct Supabase URL and keys
2. Restart dev server: Stop (Ctrl+C) and run `npm run dev` again
3. Clear browser cache and reload

### Problem: No products showing

**Solution**:
1. Go to Supabase Table Editor
2. Check `products` table has data
3. Check `is_active` column is `true`
4. Re-run seed data script if needed

### Problem: Images not loading

**Solution**:
1. Check internet connection (using Unsplash images)
2. Check browser console for errors (F12)
3. Try a different browser

### Problem: "Module not found" errors

**Solution**:
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Problem: Port 3000 already in use

**Solution**:
```bash
# Use a different port
npm run dev -- -p 3001
# Then visit: http://localhost:3001
```

---

## 📚 Additional Resources

### Documentation
- `README.md` - Project overview
- `ARCHITECTURE_EXPLAINED.md` - How Supabase & R2 work together
- `WORKFLOW_DIAGRAMS.md` - Visual flow diagrams
- `PRODUCTION_READINESS_AUDIT.md` - Complete task list

### Setup Guides
- `CLOUDFLARE_R2_SETUP.md` - Image storage setup
- `QUICK_START_R2.md` - Quick R2 setup (15 min)

### Sample Data
- `supabase/schema.sql` - Database schema
- `supabase/seed-data-quick-start.sql` - Quick start data
- `supabase/seed-data-template.sql` - Full template with R2 URLs

---

## 💡 Pro Tips

1. **Use the verification queries**
   - At the end of `seed-data-quick-start.sql`
   - Run them to check data integrity

2. **Bookmark Supabase dashboard**
   - You'll use it frequently
   - Table Editor is your friend

3. **Keep .env.local secure**
   - Never share it
   - Never commit to Git
   - Back it up securely

4. **Test on mobile**
   - Open http://localhost:3000 on your phone
   - Use same WiFi network
   - Replace `localhost` with your computer's IP

5. **Use browser DevTools**
   - Press F12 to open
   - Check Console for errors
   - Check Network tab for failed requests

---

## 🎯 What You've Accomplished

Congratulations! You now have:

✅ **A fully functional e-commerce website**
- Homepage with banners and products
- Category pages with filters
- Product detail pages
- Shopping cart
- Checkout flow
- Customer accounts

✅ **Production-ready database**
- 17 tables with relationships
- Row Level Security (RLS)
- Indexes for performance
- Sample data loaded

✅ **Modern tech stack**
- Next.js 14 (latest)
- TypeScript (type-safe)
- Tailwind CSS (beautiful UI)
- Supabase (powerful backend)

✅ **Professional features**
- SEO optimized
- Mobile responsive
- Fast performance
- Secure authentication

---

## 🚀 Ready for Production?

### Before Going Live
1. [ ] Set up Cloudflare R2 for images
2. [ ] Set up Razorpay for payments
3. [ ] Build admin panel
4. [ ] Add real product data
5. [ ] Test thoroughly
6. [ ] Deploy to Vercel
7. [ ] Configure custom domain

### Estimated Timeline
- **MVP Launch**: 12 days
- **Full Production**: 3-4 weeks
- **Advanced Features**: 2-3 months

---

## 🆘 Need Help?

### Common Issues
- Check `TROUBLESHOOTING.md` (if exists)
- Search GitHub issues
- Check Supabase documentation

### Community Support
- Supabase Discord
- Next.js Discord
- Stack Overflow

### Professional Support
- Hire a developer
- Consult with experts
- Code review services

---

**Status**: ✅ Setup Complete  
**Next**: Explore your website and start customizing!  
**Time Taken**: ~30-45 minutes  
**Difficulty**: Beginner-Friendly

**Congratulations on setting up your e-commerce store! 🎉**
