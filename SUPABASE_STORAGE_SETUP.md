# Supabase Storage Setup Guide
## No Credit Card Required! ✅

**Time Required**: 5 minutes  
**Cost**: ₹0/month (Free tier)  
**Storage**: 1GB (enough for 500-1000 product images)  
**Bandwidth**: 2GB/month

---

## ✅ Why Supabase Storage?

### Advantages
- ✅ **No credit card required** (unlike R2 or Cloudinary)
- ✅ **Already included** with your Supabase project
- ✅ **Simple setup** (just create a bucket)
- ✅ **Automatic CDN** delivery
- ✅ **1GB free storage** (perfect for MVP)
- ✅ **Public URLs** for images
- ✅ **Image optimization** built-in

### Perfect For
- MVP and early stage
- 100-500 products
- Small to medium catalogs
- Testing and development

### When to Upgrade
- When you exceed 1GB storage
- When you need more bandwidth
- When you have 1000+ products
- Upgrade to Supabase Pro (₹2,000/month) for 100GB

---

## 🚀 Quick Setup (5 Minutes)

### Step 1: Create Storage Bucket (2 min)

1. **Open Supabase Dashboard**
   - Go to your Supabase project
   - Click **Storage** in the left sidebar

2. **Create New Bucket**
   - Click **New bucket**
   - Bucket name: `product-images`
   - Public bucket: **Yes** (toggle ON)
   - File size limit: `5MB`
   - Allowed MIME types: Leave empty (we validate in code)
   - Click **Create bucket**

3. **Verify Bucket Created**
   - You should see `product-images` in the bucket list
   - Status should show as "Public"

### Step 2: Test Upload (3 min)

1. **Upload a Test Image**
   - Click on `product-images` bucket
   - Click **Upload file**
   - Select any image from your computer
   - Click **Upload**

2. **Get Public URL**
   - Click on the uploaded image
   - Click **Get URL**
   - Copy the URL
   - It should look like:
     ```
     https://xxxxx.supabase.co/storage/v1/object/public/product-images/test.jpg
     ```

3. **Test URL in Browser**
   - Paste the URL in your browser
   - Image should display
   - If it works, you're all set! ✅

---

## 📤 How to Upload Images

### Option 1: Via Admin Panel (Coming Soon)
Once the admin panel is complete, you'll be able to:
1. Go to `/admin/products/new`
2. Click "Upload Images"
3. Select images from your computer
4. Images automatically upload to Supabase Storage
5. URLs are saved to database

### Option 2: Via Supabase Dashboard (Now)
For immediate use:
1. Go to Supabase Dashboard → Storage
2. Click `product-images` bucket
3. Click **Upload file**
4. Select images
5. Copy the public URLs
6. Use URLs in your seed data

### Option 3: Via API (Programmatic)
```typescript
import { uploadImageToStorage } from '@/lib/supabase/storage';

const result = await uploadImageToStorage(file, {
  folder: 'products',
  generateBlurPlaceholder: true,
});

console.log(result.url); // Public URL
```

---

## 🎨 Image Best Practices

### Image Sizes
- **Product Images**: 800x800px to 1200x1200px
- **Category Images**: 600x600px
- **Banners**: 1920x600px (desktop), 800x600px (mobile)
- **Thumbnails**: Auto-generated at 300px width

### File Formats
- **Upload**: JPEG, PNG, WebP, GIF
- **Stored**: Automatically converted to WebP (30-50% smaller)
- **Quality**: 85% (good balance of quality and size)

### File Sizes
- **Maximum**: 5MB per image
- **Recommended**: 500KB - 1MB per image
- **Optimize before upload**: Use tools like TinyPNG, Squoosh

### Naming Convention
- Automatic: `timestamp-uuid.webp`
- Example: `1714377600000-abc123-def456.webp`
- No conflicts, unique names

---

## 📊 Storage Limits

### Free Tier (Included)
| Resource | Limit | Your Usage | Status |
|----------|-------|------------|--------|
| Storage | 1 GB | ~100 MB (100 images) | ✅ Good |
| Bandwidth | 2 GB/month | ~500 MB | ✅ Good |
| File Size | 5 MB max | ~500 KB avg | ✅ Good |

### Capacity Estimates
- **100 products** (2 images each): ~100 MB storage
- **500 products** (2 images each): ~500 MB storage
- **1000 products** (2 images each): ~1 GB storage (at limit)

### When to Upgrade
Upgrade to Supabase Pro (₹2,000/month) when:
- Storage > 800 MB
- Bandwidth > 1.5 GB/month
- Need more than 1000 products
- Want faster CDN delivery

---

## 🔧 Folder Structure

Your images will be organized like this:

```
product-images/  (bucket)
├── products/
│   ├── 1714377600000-abc123.webp
│   ├── 1714377600001-def456.webp
│   └── 1714377600002-ghi789.webp
├── categories/
│   ├── dumbbells.webp
│   └── yoga-mats.webp
└── banners/
    ├── summer-sale.webp
    └── new-arrivals.webp
```

---

## 🎯 Using Images in Your Store

### In Seed Data
```sql
INSERT INTO product_images (product_id, image_url, alt_text, is_primary) VALUES
(1, 'https://xxxxx.supabase.co/storage/v1/object/public/product-images/products/image1.webp', '5kg Dumbbell', true);
```

### In Admin Panel
```typescript
// Upload via admin panel
const formData = new FormData();
formData.append('files', imageFile);
formData.append('folder', 'products');

const response = await fetch('/api/admin/upload', {
  method: 'POST',
  body: formData,
});

const { data } = await response.json();
console.log(data[0].url); // Supabase Storage URL
```

### In Frontend
```tsx
<Image
  src={product.image_url}
  alt={product.name}
  width={800}
  height={800}
  className="object-cover"
/>
```

---

## 🆘 Troubleshooting

### Problem: "Bucket not found"
**Solution**: Create the bucket in Supabase Dashboard → Storage

### Problem: "Access denied"
**Solution**: Make sure bucket is set to **Public**

### Problem: Images not loading
**Solution**: 
1. Check bucket is public
2. Verify URL format is correct
3. Check image was uploaded successfully

### Problem: "File too large"
**Solution**: 
1. Compress image before upload
2. Use TinyPNG or Squoosh
3. Target 500KB - 1MB per image

### Problem: Running out of storage
**Solution**:
1. Delete unused images
2. Compress existing images
3. Upgrade to Supabase Pro

---

## 💡 Pro Tips

1. **Compress images before upload**
   - Use TinyPNG.com or Squoosh.app
   - Target 500KB per image
   - Saves storage and bandwidth

2. **Use WebP format**
   - Automatically converted by our code
   - 30-50% smaller than JPEG
   - Supported by all modern browsers

3. **Generate blur placeholders**
   - Better user experience
   - Smooth image loading
   - Automatic in our code

4. **Organize with folders**
   - products/, categories/, banners/
   - Easy to manage
   - Clear structure

5. **Monitor usage**
   - Check Supabase Dashboard → Storage
   - See storage and bandwidth usage
   - Plan upgrades accordingly

---

## 🚀 Next Steps

1. ✅ Create `product-images` bucket in Supabase
2. ✅ Upload a test image
3. ✅ Verify public URL works
4. ✅ Use URLs in seed data
5. ✅ Start adding products!

---

## 📚 Additional Resources

- [Supabase Storage Docs](https://supabase.com/docs/guides/storage)
- [Image Optimization Guide](https://web.dev/fast/#optimize-your-images)
- [WebP Format](https://developers.google.com/speed/webp)
- [TinyPNG](https://tinypng.com) - Image compression
- [Squoosh](https://squoosh.app) - Image optimization

---

## ✅ Summary

**What You Get**:
- ✅ 1GB free storage (500-1000 images)
- ✅ 2GB free bandwidth/month
- ✅ Automatic CDN delivery
- ✅ No credit card required
- ✅ Simple setup (5 minutes)
- ✅ Public URLs for all images
- ✅ Automatic WebP conversion
- ✅ Blur placeholder generation

**Perfect For**:
- MVP and early stage
- 100-500 products
- Testing and development
- No credit card available

**When to Upgrade**:
- 1000+ products
- High traffic (>2GB bandwidth/month)
- Need more storage
- Want faster CDN

---

**Status**: ✅ Ready to Use  
**Cost**: ₹0/month  
**Setup Time**: 5 minutes  
**Credit Card**: Not required ✅

**Start uploading your product images now! 🚀**
