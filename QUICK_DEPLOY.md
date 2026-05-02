# Quick Deploy Guide
## Get Your Store Live in 3 Hours

**For experienced developers who want the essentials only.**

---

## Prerequisites

- GitHub account
- Vercel account
- Supabase account
- Product images ready (compressed, 800x800px)

---

## Step 1: Clean & Build (5 min)

```bash
cd stuti-creation-fitness

# Delete security-risk files
rm make-admin.html
rm src/app/api/admin/make-admin/route.ts
rm MAKE_ADMIN_GUIDE.md
rm ADMIN_ACCESS_FIX.md

# Test build
npm install
npm run build
npm start  # Test at localhost:3000

# Git
git init
git add .
git commit -m "Production ready"
```

---

## Step 2: Supabase Setup (10 min)

1. **Create project** at supabase.com
   - Region: Mumbai (ap-south-1)
   - Plan: Free

2. **Save credentials** (Settings → API):
   - Project URL
   - anon key
   - service_role key

3. **Run schema** (SQL Editor):
   ```sql
   -- Copy and run: supabase/schema.sql
   -- Copy and run: supabase/fix-profile-creation.sql
   ```

4. **Create trigger** (Database → Triggers):
   - Name: `on_auth_user_created`
   - Table: `auth.users`
   - Event: Insert (After)
   - Function: `public.handle_new_user()`

5. **Create storage** (Storage):
   - Bucket: `product-images`
   - Public: ON
   - Folders: `products/`, `categories/`, `banners/`

---

## Step 3: Deploy to Vercel (10 min)

```bash
# Push to GitHub
git remote add origin https://github.com/YOUR-USERNAME/stuti-creation-fitness.git
git push -u origin main
```

1. **Import to Vercel** (vercel.com)
   - Import GitHub repo
   - Framework: Next.js (auto)

2. **Add env vars**:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   NEXT_PUBLIC_SITE_URL=https://your-project.vercel.app
   ```

3. **Deploy** → Copy URL

4. **Update Supabase** (Authentication → URL Configuration):
   - Site URL: `https://your-project.vercel.app`
   - Redirect URLs: `https://your-project.vercel.app/**`

5. **Update Vercel** env var:
   - `NEXT_PUBLIC_SITE_URL` → your Vercel URL
   - Redeploy

---

## Step 4: Create Admin (5 min)

1. **Register** on your site with business email
2. **Verify email**
3. **Set admin role** (Supabase → Table Editor → profiles):
   ```sql
   UPDATE profiles SET role = 'admin' WHERE email = 'your-email@example.com';
   ```
4. **Test**: Visit `/admin`

---

## Step 5: Add Content (1-3 hours)

### Upload Images
- Supabase → Storage → `product-images`
- Upload to `products/`, `categories/`, `banners/`
- Copy URLs

### Add Categories
```sql
INSERT INTO categories (name, slug, description, image_url, is_active, display_order) VALUES
('Dumbbells', 'dumbbells', 'Premium dumbbells', 'https://...', true, 1),
('Yoga Mats', 'yoga-mats', 'Comfortable mats', 'https://...', true, 2);
```

### Add Products
```sql
INSERT INTO products (
  sku, name, slug, category_id, brand,
  short_description, description,
  mrp, sell_price, stock_quantity,
  hsn_code, gst_percent, is_active
) VALUES (
  'DB-5KG-001', '5kg Dumbbell Set', '5kg-dumbbell-set', 1, 'FitPro',
  'Premium rubber-coated dumbbells',
  '<p>High-quality dumbbells with ergonomic grip.</p>',
  1999, 1499, 50,
  '95069990', 18, true
) RETURNING id;

-- Add images (use returned product ID)
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(1, 'https://...', '5kg Dumbbell - Front', true, 1),
(1, 'https://...', '5kg Dumbbell - Side', false, 2);
```

### Add Banners
```sql
INSERT INTO banners (title, image_url, link, is_active, display_order) VALUES
('Welcome', 'https://...', '/products', true, 1),
('Free Delivery', 'https://...', '/products', true, 2);
```

---

## Step 6: Test (30 min)

### Customer Flow
- [ ] Homepage loads
- [ ] Products display
- [ ] Add to cart
- [ ] Checkout
- [ ] Register/Login
- [ ] Place order

### Admin Panel
- [ ] Access `/admin`
- [ ] View dashboard
- [ ] View orders
- [ ] Update order status

### Mobile
- [ ] Responsive design
- [ ] All features work

---

## Step 7: Go Live! 🎉

1. **Final checks**:
   - All products added
   - Images loading
   - Admin working
   - Mobile responsive

2. **Launch**:
   - Announce on social media
   - Enable monitoring

---

## Optional: Custom Domain

1. **Buy domain** (₹500-1500/year)
2. **Add to Vercel** (Settings → Domains)
3. **Configure DNS**:
   - A: @ → 76.76.21.21
   - CNAME: www → cname.vercel-dns.com
4. **Update env vars** with new domain
5. **Redeploy**

---

## Optional: Razorpay Payments

1. **Sign up** at razorpay.com
2. **Complete KYC** (1-2 days)
3. **Get API keys** (Settings → API)
4. **Add to Vercel**:
   ```
   NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_xxxxx
   RAZORPAY_KEY_SECRET=your_secret
   RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
   ```
5. **Configure webhook**: `/api/webhooks/razorpay`
6. **Redeploy**

---

## Troubleshooting

**Images not loading?**
- Check bucket is public
- Verify URLs are correct

**Can't access admin?**
- Verify role is 'admin'
- Log out and back in

**Build fails?**
- Check env vars in Vercel
- Verify Supabase URL

**Products not showing?**
- Check `is_active = true`
- Verify category exists

---

## Resources

- **Full Guide**: `COMPLETE_DEPLOYMENT_GUIDE.md`
- **Checklist**: `DEPLOYMENT_CHECKLIST.md`
- **Flowchart**: `DEPLOYMENT_FLOWCHART.md`
- **Architecture**: `ARCHITECTURE_EXPLAINED.md`

---

## Cost

- **Vercel**: ₹0/month (Free tier)
- **Supabase**: ₹0/month (Free tier)
- **Domain**: ₹500-1500/year (optional)
- **Razorpay**: 2% per transaction

---

## Support

- Vercel: https://vercel.com/support
- Supabase: https://supabase.com/support
- Razorpay: https://razorpay.com/support

---

**That's it! Your store is live.** 🚀

**Total Time**: ~3 hours (without content entry)
