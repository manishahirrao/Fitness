# Cloudflare R2 Setup Guide

This guide will help you set up Cloudflare R2 for storing product images with **10GB free storage** and **zero egress fees** (unlimited bandwidth).

---

## 📋 Prerequisites

- Cloudflare account (free)
- Credit card (required for R2, but you won't be charged on free tier)

---

## 🚀 Step 1: Create Cloudflare R2 Bucket

### 1.1 Sign Up / Log In to Cloudflare
1. Go to [cloudflare.com](https://cloudflare.com)
2. Sign up or log in to your account

### 1.2 Enable R2
1. In the Cloudflare dashboard, click **R2** in the left sidebar
2. Click **Purchase R2 Plan** (don't worry, free tier is available)
3. Add a payment method (required but won't be charged on free tier)
4. Confirm and enable R2

### 1.3 Create a Bucket
1. Click **Create bucket**
2. Enter bucket name: `stuti-fitness-products` (or your preferred name)
3. Select location: **Automatic** (Cloudflare will choose optimal location)
4. Click **Create bucket**

---

## 🔑 Step 2: Get API Credentials

### 2.1 Create API Token
1. In R2 dashboard, click **Manage R2 API Tokens**
2. Click **Create API token**
3. Token name: `stuti-fitness-upload`
4. Permissions:
   - **Object Read & Write** (for uploading and deleting images)
5. TTL: **Forever** (or set expiry as needed)
6. Click **Create API Token**

### 2.2 Save Credentials
You'll see three important values:
- **Access Key ID**: `abc123...`
- **Secret Access Key**: `xyz789...` (shown only once!)
- **Endpoint URL**: `https://[account-id].r2.cloudflarestorage.com`

⚠️ **Important**: Copy the Secret Access Key now! You won't be able to see it again.

---

## 🌐 Step 3: Configure Public Access

### 3.1 Connect Custom Domain (Recommended)
1. Go to your bucket settings
2. Click **Settings** tab
3. Under **Public access**, click **Connect Domain**
4. Enter subdomain: `images.yourdomain.com` (or use Cloudflare's default)
5. Click **Connect domain**

### 3.2 Alternative: Use R2.dev Subdomain
1. In bucket settings, enable **R2.dev subdomain**
2. You'll get a URL like: `https://pub-[hash].r2.dev`
3. This is free but has rate limits (use custom domain for production)

---

## ⚙️ Step 4: Configure Environment Variables

### 4.1 Update `.env.local`
Open `stuti-creation-fitness/.env.local` and add:

```env
# Cloudflare R2
CLOUDFLARE_R2_ENDPOINT=https://[your-account-id].r2.cloudflarestorage.com
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key_id_here
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_access_key_here
CLOUDFLARE_R2_BUCKET=stuti-fitness-products
CLOUDFLARE_R2_PUBLIC_URL=https://images.yourdomain.com
NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_DOMAIN=images.yourdomain.com
```

**Replace:**
- `[your-account-id]` with your Cloudflare account ID
- `your_access_key_id_here` with your Access Key ID
- `your_secret_access_key_here` with your Secret Access Key
- `images.yourdomain.com` with your custom domain or R2.dev URL

### 4.2 Verify Configuration
Run the development server:
```bash
npm run dev
```

If you see errors about missing R2 credentials, double-check your `.env.local` file.

---

## 📤 Step 5: Upload Sample Images

### Option 1: Using the Upload Script

1. **Install tsx** (if not already installed):
   ```bash
   npm install -D tsx
   ```

2. **Run the upload script**:
   ```bash
   npx tsx scripts/upload-sample-images.ts
   ```

3. **Copy the URLs** from the output and use them in your product seed data

### Option 2: Manual Upload via API

Use the admin upload API:

```bash
curl -X POST http://localhost:3000/api/admin/upload \
  -H "Authorization: Bearer YOUR_AUTH_TOKEN" \
  -F "files=@/path/to/image.jpg" \
  -F "folder=products" \
  -F "generateBlurPlaceholder=true"
```

### Option 3: Direct Upload to R2

Use the Cloudflare dashboard:
1. Go to your bucket
2. Click **Upload**
3. Drag and drop images
4. Copy the public URLs

---

## 🎨 Step 6: Add Products with Images

### 6.1 Create Sample Products SQL

```sql
-- Insert categories
INSERT INTO categories (name, slug, description, image_url, is_active, display_order) VALUES
('Dumbbells', 'dumbbells', 'Premium quality dumbbells', 'https://images.yourdomain.com/categories/dumbbells.webp', true, 1),
('Yoga Mats', 'yoga-mats', 'Comfortable yoga mats', 'https://images.yourdomain.com/categories/yoga-mats.webp', true, 2),
('Resistance Bands', 'resistance-bands', 'Versatile resistance bands', 'https://images.yourdomain.com/categories/bands.webp', true, 3);

-- Insert products
INSERT INTO products (sku, name, slug, category_id, brand, short_description, description, mrp, sell_price, stock_quantity, is_active, is_featured, is_best_seller) VALUES
('DB-5KG-001', '5kg Dumbbell Set', '5kg-dumbbell-set', 1, 'FitPro', 'Premium 5kg dumbbell set', 'High-quality rubber-coated dumbbells perfect for home workouts', 1999, 1499, 50, true, true, true),
('YM-6MM-001', 'Premium Yoga Mat 6mm', 'premium-yoga-mat-6mm', 2, 'YogaLife', 'Extra thick 6mm yoga mat', 'Non-slip surface with carrying strap', 1499, 999, 100, true, true, false);

-- Insert product images (replace URLs with your R2 URLs)
INSERT INTO product_images (product_id, image_url, alt_text, is_primary, display_order) VALUES
(1, 'https://images.yourdomain.com/products/dumbbells/dumbbell-1.webp', '5kg Dumbbell Set', true, 1),
(1, 'https://images.yourdomain.com/products/dumbbells/dumbbell-2.webp', '5kg Dumbbell Set - Side View', false, 2),
(2, 'https://images.yourdomain.com/products/yoga-mats/yoga-mat-1.webp', 'Premium Yoga Mat', true, 1);
```

### 6.2 Run the SQL in Supabase
1. Open Supabase SQL Editor
2. Paste the SQL above (with your R2 URLs)
3. Click **Run**

---

## ✅ Step 7: Verify Everything Works

### 7.1 Check Homepage
1. Visit `http://localhost:3000`
2. You should see:
   - Category grid with images
   - Product rows with images
   - All images loading from R2

### 7.2 Check Product Page
1. Click on a product
2. Verify images load correctly
3. Check browser DevTools Network tab to confirm images are from R2

---

## 📊 R2 Free Tier Limits

| Resource | Free Tier | Notes |
|----------|-----------|-------|
| Storage | 10 GB | Enough for ~5,000 product images |
| Class A Operations | 1M/month | PUT, POST, LIST requests |
| Class B Operations | 10M/month | GET, HEAD requests |
| Egress | **Unlimited** | Zero bandwidth charges! |

### When to Upgrade?
- Storage > 8GB: Upgrade to paid plan ($0.015/GB/month)
- Operations exceed limits: Upgrade or optimize caching

---

## 🔧 Troubleshooting

### Error: "CLOUDFLARE_R2_ENDPOINT is not defined"
- Check `.env.local` file exists
- Verify all R2 variables are set
- Restart the dev server: `npm run dev`

### Error: "Access Denied"
- Verify API token has **Object Read & Write** permissions
- Check Access Key ID and Secret Access Key are correct
- Ensure bucket name matches

### Images not loading
- Check public access is enabled on bucket
- Verify custom domain is connected
- Check CORS settings in R2 bucket settings

### Upload fails with "Invalid file type"
- Only JPEG, PNG, WebP, GIF are allowed
- Check file size < 5MB
- Verify file is not corrupted

---

## 🎯 Next Steps

1. ✅ Set up Cloudflare R2 bucket
2. ✅ Configure environment variables
3. ✅ Upload sample images
4. ✅ Add products to database
5. 🚀 Build admin panel for easy image management (Task 13)

---

## 📚 Additional Resources

- [Cloudflare R2 Documentation](https://developers.cloudflare.com/r2/)
- [R2 Pricing](https://developers.cloudflare.com/r2/pricing/)
- [AWS S3 SDK for JavaScript](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)

---

## 💡 Pro Tips

1. **Use WebP format**: All images are automatically converted to WebP for 30-50% smaller file sizes
2. **Enable blur placeholders**: Set `generateBlurPlaceholder: true` for better UX
3. **Generate thumbnails**: Set `generateThumbnail: true` for faster loading
4. **Cache images**: R2 URLs include `Cache-Control` headers for 1-year caching
5. **Use custom domain**: Better for SEO and branding than R2.dev URLs

---

**Status**: Ready to use  
**Cost**: ₹0/month (free tier)  
**Bandwidth**: Unlimited (zero egress fees)  
**Storage**: 10GB free
