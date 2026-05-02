# Quick Start: Cloudflare R2 Setup (15 Minutes)

## 🚀 Fast Track to Get Your Store Running

### Step 1: Create R2 Bucket (5 min)
1. Go to [dash.cloudflare.com](https://dash.cloudflare.com)
2. Click **R2** → **Create bucket**
3. Name: `stuti-fitness-products`
4. Click **Create**

### Step 2: Get API Credentials (3 min)
1. Click **Manage R2 API Tokens**
2. Click **Create API token**
3. Name: `stuti-fitness-upload`
4. Permissions: **Object Read & Write**
5. Click **Create** and **copy all credentials**

### Step 3: Enable Public Access (2 min)
1. Go to bucket settings
2. Click **Settings** → **Public access**
3. Enable **R2.dev subdomain** (or connect custom domain)
4. Copy the public URL

### Step 4: Configure Environment (2 min)
Edit `stuti-creation-fitness/.env.local`:

```env
CLOUDFLARE_R2_ENDPOINT=https://[your-account-id].r2.cloudflarestorage.com
CLOUDFLARE_R2_ACCESS_KEY_ID=paste_access_key_here
CLOUDFLARE_R2_SECRET_ACCESS_KEY=paste_secret_key_here
CLOUDFLARE_R2_BUCKET=stuti-fitness-products
CLOUDFLARE_R2_PUBLIC_URL=https://pub-xxxxx.r2.dev
NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_DOMAIN=pub-xxxxx.r2.dev
```

### Step 5: Test (3 min)
```bash
cd stuti-creation-fitness
npm run dev
```

Visit http://localhost:3000 - if no R2 errors, you're ready! ✅

---

## 📤 Upload Sample Images (Choose One)

### Option A: Automated Script (Recommended)
```bash
npx tsx scripts/upload-sample-images.ts
```
Copy the URLs from output.

### Option B: Manual Upload
1. Go to R2 bucket in Cloudflare dashboard
2. Click **Upload**
3. Drag and drop images
4. Copy public URLs

### Option C: Use Free Stock Images
Use placeholder URLs temporarily:
```
https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800
```

---

## 📊 Add Sample Data (5 min)

1. Open `supabase/seed-data-template.sql`
2. Replace `YOUR-R2-DOMAIN` with your R2 public URL
3. Copy the SQL
4. Go to Supabase SQL Editor
5. Paste and click **Run**

---

## ✅ Verify Everything Works

Visit your site:
- ✅ Homepage shows categories with images
- ✅ Product rows display products
- ✅ Click a product → images load
- ✅ Check browser DevTools → images from R2

---

## 🆘 Troubleshooting

**Error: "CLOUDFLARE_R2_ENDPOINT is not defined"**
→ Check `.env.local` exists and has all R2 variables

**Images not loading**
→ Verify public access is enabled on R2 bucket

**Upload fails**
→ Check API token has "Object Read & Write" permissions

---

## 💰 Cost Breakdown

| Resource | Free Tier | Your Usage | Cost |
|----------|-----------|------------|------|
| Storage | 10 GB | ~1 GB (500 images) | ₹0 |
| Bandwidth | Unlimited | Any | ₹0 |
| Operations | 1M/month | ~10K/month | ₹0 |
| **Total** | | | **₹0/month** |

---

## 📚 Full Documentation

- **Complete Setup**: `CLOUDFLARE_R2_SETUP.md`
- **Implementation Details**: `R2_IMPLEMENTATION_SUMMARY.md`
- **Seed Data Template**: `supabase/seed-data-template.sql`

---

## 🎯 What You Get

✅ **10GB free storage** (5,000+ product images)  
✅ **Unlimited bandwidth** (zero egress fees)  
✅ **Automatic WebP conversion** (30-50% smaller files)  
✅ **CDN delivery** (fast global access)  
✅ **Blur placeholders** (better UX)  
✅ **Admin upload API** (ready for admin panel)

---

**Total Time**: 15 minutes  
**Total Cost**: ₹0/month  
**Result**: Production-ready image storage 🎉
