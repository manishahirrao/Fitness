# Production Deployment Checklist
## Quick Reference for Going Live

**Print this and check off as you go!**

---

## 📦 Pre-Deployment (30 minutes)

### Code Preparation
- [ ] Delete `make-admin.html`
- [ ] Delete `src/app/api/admin/make-admin/route.ts`
- [ ] Delete `MAKE_ADMIN_GUIDE.md`
- [ ] Delete `ADMIN_ACCESS_FIX.md`
- [ ] Verify `.env.local` is in `.gitignore`
- [ ] Run `npm run build` locally (no errors)
- [ ] Test production build with `npm start`

### Accounts Created
- [ ] GitHub account
- [ ] Vercel account
- [ ] Supabase account
- [ ] Razorpay account (can do later)

### Content Ready
- [ ] Product information prepared
- [ ] Product images compressed (800x800px, <500KB)
- [ ] Category names decided
- [ ] Business email ready
- [ ] Domain purchased (optional)

---

## 🗄️ Database Setup (15 minutes)

### Supabase Project
- [ ] Created new Supabase project
- [ ] Region: Mumbai (ap-south-1)
- [ ] Saved Project URL
- [ ] Saved anon key
- [ ] Saved service_role key (keep secret!)

### Database Schema
- [ ] Opened SQL Editor
- [ ] Ran `supabase/schema.sql`
- [ ] Verified 17+ tables created
- [ ] Ran `supabase/fix-profile-creation.sql`
- [ ] Created trigger: `on_auth_user_created`

### Authentication
- [ ] Enabled Email provider
- [ ] Enabled email confirmation
- [ ] Customized email templates (optional)

---

## 📁 Storage Setup (10 minutes)

### Bucket Creation
- [ ] Created `product-images` bucket
- [ ] Set as public bucket
- [ ] File size limit: 5MB
- [ ] Created folders: `products/`, `categories/`, `banners/`

### Storage Policies
- [ ] Added public read policy
- [ ] Added authenticated upload policy
- [ ] Added admin delete policy
- [ ] Tested upload and public access

---

## 🚀 Vercel Deployment (20 minutes)

### GitHub
- [ ] Initialized git repository
- [ ] Committed all files
- [ ] Created GitHub repository
- [ ] Pushed code to GitHub

### Vercel Setup
- [ ] Signed up for Vercel
- [ ] Imported GitHub repository
- [ ] Framework: Next.js (auto-detected)
- [ ] Added environment variables:
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`
  - [ ] `NEXT_PUBLIC_SITE_URL`
- [ ] Clicked Deploy
- [ ] Deployment successful
- [ ] Copied Vercel URL

### Supabase Configuration
- [ ] Updated Site URL in Supabase
- [ ] Added redirect URLs in Supabase
- [ ] Updated `NEXT_PUBLIC_SITE_URL` in Vercel
- [ ] Redeployed

---

## 🌐 Domain Setup (30 minutes) - Optional

### Domain Purchase
- [ ] Bought domain from registrar
- [ ] Domain: ________________

### Vercel Domain
- [ ] Added domain to Vercel
- [ ] Added www subdomain
- [ ] Noted DNS records

### DNS Configuration
- [ ] Added A record: @ → 76.76.21.21
- [ ] Added CNAME: www → cname.vercel-dns.com
- [ ] Waited for DNS propagation (10-60 min)
- [ ] Verified domain works

### Update URLs
- [ ] Updated `NEXT_PUBLIC_SITE_URL` in Vercel
- [ ] Updated Site URL in Supabase
- [ ] Updated Redirect URLs in Supabase
- [ ] Redeployed

---

## 👤 Admin Account (10 minutes)

### Registration
- [ ] Visited production site
- [ ] Registered new account
- [ ] Used business email
- [ ] Verified email

### Admin Role
- [ ] Opened Supabase Table Editor
- [ ] Found user in `profiles` table
- [ ] Changed role to `admin`
- [ ] Logged out and logged back in
- [ ] Accessed `/admin` successfully

---

## 📦 Content Addition (1-3 hours)

### Images
- [ ] Uploaded category images to Storage
- [ ] Uploaded product images to Storage
- [ ] Uploaded banner images to Storage
- [ ] Tested all image URLs

### Categories
- [ ] Added categories via SQL
- [ ] Noted category IDs
- [ ] Verified categories display on site

### Products
- [ ] Added products via SQL
- [ ] Added product images
- [ ] Added product specifications
- [ ] Verified products display on site
- [ ] Checked product detail pages

### Banners
- [ ] Added homepage banners via SQL
- [ ] Verified banners display
- [ ] Checked banner links work

---

## 💳 Payment Setup (30 minutes) - Can do later

### Razorpay Account
- [ ] Signed up for Razorpay
- [ ] Completed KYC verification
- [ ] Got Test API keys
- [ ] Got Live API keys (after KYC)

### Vercel Configuration
- [ ] Added `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- [ ] Added `RAZORPAY_KEY_SECRET`
- [ ] Added `RAZORPAY_WEBHOOK_SECRET`
- [ ] Redeployed

### Webhook Setup
- [ ] Configured webhook in Razorpay
- [ ] URL: `https://your-site.com/api/webhooks/razorpay`
- [ ] Selected all payment events
- [ ] Tested webhook

---

## ✅ Testing (1 hour)

### Customer Journey
- [ ] Homepage loads
- [ ] All images display
- [ ] Categories work
- [ ] Product pages load
- [ ] Search works
- [ ] Add to cart works
- [ ] Cart page works
- [ ] Checkout flow (3 steps)
- [ ] Can register
- [ ] Can login
- [ ] Email verification works
- [ ] Can place order
- [ ] Payment works (if configured)
- [ ] Order confirmation
- [ ] Order in account

### Admin Panel
- [ ] Can access `/admin`
- [ ] Dashboard shows stats
- [ ] Products list works
- [ ] Orders list works
- [ ] Can view order details
- [ ] Can update order status
- [ ] Inventory page works
- [ ] Categories page works
- [ ] Coupons page works
- [ ] Reviews page works
- [ ] Banners page works

### Mobile Testing
- [ ] Responsive design works
- [ ] Navigation works
- [ ] Images load
- [ ] Forms work
- [ ] Checkout works
- [ ] Payment works

### Browser Testing
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers

### Performance
- [ ] Lighthouse score >85
- [ ] PageSpeed score >85
- [ ] Images optimized
- [ ] Fast loading

---

## 🎉 Go Live!

### Final Checks
- [ ] All products added
- [ ] All images uploaded
- [ ] Categories configured
- [ ] Banners added
- [ ] Admin working
- [ ] Payment configured (or COD only)
- [ ] Domain working (if custom)
- [ ] SSL active (automatic)
- [ ] All tests passed
- [ ] Mobile responsive
- [ ] Performance good

### Launch
- [ ] Announced on social media
- [ ] Sent email to customers
- [ ] Updated Google My Business
- [ ] Submitted to Google Search Console
- [ ] Monitoring enabled

---

## 📊 Post-Launch Monitoring

### Daily
- [ ] Check new orders
- [ ] Process payments
- [ ] Update order status
- [ ] Monitor inventory
- [ ] Respond to queries

### Weekly
- [ ] Review sales
- [ ] Update stock
- [ ] Add new products
- [ ] Check performance
- [ ] Backup database

### Monthly
- [ ] Review analytics
- [ ] Optimize pages
- [ ] Update content
- [ ] Security check
- [ ] Review costs

---

## 🆘 Emergency Contacts

### Services
- **Vercel Support**: https://vercel.com/support
- **Supabase Support**: https://supabase.com/support
- **Razorpay Support**: https://razorpay.com/support

### Documentation
- **Complete Guide**: `COMPLETE_DEPLOYMENT_GUIDE.md`
- **Architecture**: `ARCHITECTURE_EXPLAINED.md`
- **Admin Panel**: `ADMIN_PANEL_COMPLETE.md`

---

## 💰 Cost Tracking

### Current Costs
- Vercel: ₹0/month (Free tier)
- Supabase: ₹0/month (Free tier)
- Domain: ₹___/year
- Razorpay: 2% per transaction
- **Total**: ₹___/month

### Usage Limits (Free Tier)
- Vercel: 100GB bandwidth/month
- Supabase: 500MB database, 1GB storage, 2GB bandwidth
- Monitor usage to avoid overages

---

## 📝 Notes

**Deployment Date**: _______________

**Production URL**: _______________

**Admin Email**: _______________

**Issues Encountered**:
- 
- 
- 

**Resolutions**:
- 
- 
- 

---

**Status**: ⬜ Not Started | 🔄 In Progress | ✅ Complete

**Print this checklist and check off items as you complete them!**

---

**Good luck with your launch! 🚀**
