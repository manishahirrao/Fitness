# How Supabase & Cloudflare R2 Work Together

## 🏗️ System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER'S BROWSER                               │
│  (Customer visiting stuticreationfitness.in)                        │
└────────────┬────────────────────────────────────────────────────────┘
             │
             │ 1. Visits website
             ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    VERCEL (Hosting)                                  │
│  ┌───────────────────────────────────────────────────────────────┐  │
│  │              Next.js Application                               │  │
│  │  • Homepage, Product Pages, Cart, Checkout                    │  │
│  │  • Server-Side Rendering (SSR)                                │  │
│  │  • API Routes (/api/*)                                        │  │
│  └───────────────────────────────────────────────────────────────┘  │
└────────┬──────────────────────────────────────────┬─────────────────┘
         │                                           │
         │ 2. Fetch data                            │ 3. Fetch images
         │ (products, categories, orders)           │ (product photos)
         ↓                                           ↓
┌─────────────────────────────────┐    ┌──────────────────────────────┐
│      SUPABASE (Database)        │    │   CLOUDFLARE R2 (Storage)    │
│  ┌───────────────────────────┐  │    │  ┌────────────────────────┐  │
│  │   PostgreSQL Database     │  │    │  │   Image Storage        │  │
│  │  • products               │  │    │  │  • product-1.webp      │  │
│  │  • categories             │  │    │  │  • product-2.webp      │  │
│  │  • orders                 │  │    │  │  • category-1.webp     │  │
│  │  • users                  │  │    │  │  • banner-1.webp       │  │
│  │  • cart_items             │  │    │  └────────────────────────┘  │
│  │  • product_images         │  │    │                               │
│  │    (stores R2 URLs)       │  │    │  Public URL:                 │
│  └───────────────────────────┘  │    │  images.yourdomain.com       │
│                                  │    └──────────────────────────────┘
│  ┌───────────────────────────┐  │
│  │   Authentication          │  │
│  │  • User login/signup      │  │
│  │  • Google OAuth           │  │
│  │  • Session management     │  │
│  └───────────────────────────┘  │
│                                  │
│  ┌───────────────────────────┐  │
│  │   Row Level Security      │  │
│  │  • Users see only their   │  │
│  │    own orders & cart      │  │
│  └───────────────────────────┘  │
└──────────────────────────────────┘
```

---

## 🔄 How They Work Together

### **Supabase = Database + Auth**
Stores all your **structured data**:
- Product information (name, price, SKU, description)
- Categories
- Orders and order items
- User accounts
- Cart items
- **Image URLs** (not the actual images!)

### **Cloudflare R2 = Image Storage**
Stores all your **image files**:
- Product photos
- Category images
- Banner images
- User avatars

---

## 📊 Data Flow Example: Viewing a Product

Let's trace what happens when a customer visits a product page:

### Step 1: User Visits Product Page
```
Customer → https://stuticreationfitness.in/product/5kg-dumbbell-set
```

### Step 2: Next.js Fetches Product Data from Supabase
```typescript
// src/lib/data/products.ts
const { data: product } = await supabase
  .from('products')
  .select(`
    *,
    images:product_images(image_url, alt_text)
  `)
  .eq('slug', '5kg-dumbbell-set')
  .single();

// Returns:
{
  id: 1,
  name: "5kg Dumbbell Set",
  price: 1499,
  description: "Premium dumbbells...",
  images: [
    { image_url: "https://images.yourdomain.com/products/dumbbell-1.webp" },
    { image_url: "https://images.yourdomain.com/products/dumbbell-2.webp" }
  ]
}
```

### Step 3: Next.js Renders HTML with R2 Image URLs
```html
<img 
  src="https://images.yourdomain.com/products/dumbbell-1.webp" 
  alt="5kg Dumbbell Set"
/>
```

### Step 4: Browser Fetches Images from R2
```
Browser → https://images.yourdomain.com/products/dumbbell-1.webp
         → Cloudflare R2 returns the image
         → Browser displays the image
```

---

## 🎯 Key Concept: Separation of Concerns

### Supabase Stores:
✅ **Metadata** (what the product is)
- Product name: "5kg Dumbbell Set"
- Price: ₹1,499
- Stock: 50 units
- **Image URL**: `https://images.yourdomain.com/products/dumbbell-1.webp`

### Cloudflare R2 Stores:
✅ **Actual Files** (the product photo)
- The actual JPEG/PNG/WebP image file
- Accessible via public URL
- Delivered via CDN (fast global access)

---

## 📤 Data Flow Example: Admin Uploads Product Image

### Step 1: Admin Selects Image in Admin Panel
```javascript
// Admin panel (future Task 13)
const file = document.getElementById('imageInput').files[0];
```

### Step 2: Upload to R2 via API Route
```javascript
const formData = new FormData();
formData.append('files', file);
formData.append('folder', 'products');

const response = await fetch('/api/admin/upload', {
  method: 'POST',
  body: formData
});

const result = await response.json();
// Returns: { url: "https://images.yourdomain.com/products/1234-uuid.webp" }
```

### Step 3: API Route Processes Upload
```typescript
// src/app/api/admin/upload/route.ts
1. Validate user is admin
2. Optimize image (convert to WebP, compress)
3. Upload to Cloudflare R2
4. Return public URL
```

### Step 4: Save URL to Supabase
```javascript
// Admin saves product with image URL
await supabase.from('products').insert({
  name: "5kg Dumbbell Set",
  price: 1499,
  // ... other fields
});

await supabase.from('product_images').insert({
  product_id: 1,
  image_url: "https://images.yourdomain.com/products/1234-uuid.webp",
  is_primary: true
});
```

---

## 🔐 Security & Access Control

### Supabase Security (Row Level Security)
```sql
-- Users can only see their own orders
CREATE POLICY "Users can view own orders"
ON orders FOR SELECT
USING (auth.uid() = user_id);

-- Only admins can insert products
CREATE POLICY "Admins can insert products"
ON products FOR INSERT
USING (
  EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() 
    AND role IN ('admin', 'manager')
  )
);
```

### R2 Security
- **Public Read**: Anyone can view images (needed for website)
- **Private Write**: Only authenticated admins can upload (via API)
- **Presigned URLs**: Temporary upload links for direct browser uploads

---

## 💰 Cost Breakdown

### Supabase Free Tier
| Resource | Limit | Your Usage | Cost |
|----------|-------|------------|------|
| Database Storage | 500 MB | ~50 MB | ₹0 |
| Bandwidth | 5 GB/month | ~2 GB | ₹0 |
| Auth Users | 50,000 MAU | ~100 | ₹0 |

### Cloudflare R2 Free Tier
| Resource | Limit | Your Usage | Cost |
|----------|-------|------------|------|
| Storage | 10 GB | ~1 GB | ₹0 |
| Bandwidth | **Unlimited** | Any | ₹0 |
| Operations | 1M/month | ~10K | ₹0 |

**Total Monthly Cost: ₹0** 🎉

---

## 🚀 Why This Architecture?

### 1. **Cost Efficiency**
- Supabase free tier: 500MB database (enough for 10,000+ products)
- R2 free tier: 10GB storage + **unlimited bandwidth**
- Alternative (AWS S3): Would cost ~₹500-1000/month for bandwidth

### 2. **Performance**
- **Supabase**: Fast PostgreSQL queries with indexes
- **R2**: CDN-backed image delivery (fast globally)
- **Separation**: Database queries don't slow down image loading

### 3. **Scalability**
- **Supabase**: Scales to millions of rows
- **R2**: Scales to petabytes of storage
- **Independent scaling**: Scale database and storage separately

### 4. **Developer Experience**
- **Supabase**: SQL queries, real-time subscriptions, built-in auth
- **R2**: S3-compatible API (familiar to developers)
- **TypeScript**: Full type safety throughout

---

## 📋 Database Tables & R2 Relationship

### Products Table (Supabase)
```sql
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  price INTEGER NOT NULL,
  description TEXT,
  stock_quantity INTEGER DEFAULT 0,
  -- No image data stored here!
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Product Images Table (Supabase)
```sql
CREATE TABLE product_images (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id),
  image_url TEXT NOT NULL,  -- R2 public URL stored here!
  alt_text TEXT,
  is_primary BOOLEAN DEFAULT false,
  display_order INTEGER DEFAULT 0
);
```

### R2 Storage Structure
```
stuti-fitness-products/  (bucket)
├── products/
│   ├── 1234567890-uuid.webp
│   ├── 1234567891-uuid.webp
│   └── 1234567892-uuid.webp
├── categories/
│   ├── dumbbells.webp
│   └── yoga-mats.webp
└── banners/
    ├── summer-sale.webp
    └── new-arrivals.webp
```

---

## 🔄 Complete User Journey Example

### Customer Browses Products

```
1. User visits homepage
   ↓
2. Next.js fetches from Supabase:
   - Categories (with R2 image URLs)
   - Featured products (with R2 image URLs)
   ↓
3. Next.js renders HTML with R2 URLs
   ↓
4. Browser fetches images from R2
   ↓
5. User sees beautiful product grid!
```

### Customer Adds to Cart

```
1. User clicks "Add to Cart"
   ↓
2. Next.js saves to Supabase cart_items table:
   INSERT INTO cart_items (user_id, product_id, quantity)
   ↓
3. Cart count updates in header
   ↓
4. User continues shopping
```

### Customer Checks Out

```
1. User proceeds to checkout
   ↓
2. Next.js fetches cart items from Supabase
   ↓
3. User enters address, payment method
   ↓
4. Next.js creates order in Supabase:
   - orders table (order details)
   - order_items table (products ordered)
   - Decrements stock_quantity
   ↓
5. Payment processed via Razorpay
   ↓
6. Order confirmation email sent
```

---

## 🎓 Simple Analogy

Think of your e-commerce platform like a **library**:

### **Supabase = Library Catalog**
- Stores information about books (products)
- Book title, author, price, ISBN
- **Location of book cover photo** (URL)
- Who borrowed which book (orders)

### **Cloudflare R2 = Photo Archive**
- Stores actual book cover photos
- High-resolution images
- Fast access for anyone who needs them

### **Your Website = Library Website**
- Shows book catalog from Supabase
- Displays book covers from R2
- Lets users borrow books (place orders)

---

## 🔧 Technical Implementation

### Environment Variables
```env
# Supabase (Database + Auth)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Cloudflare R2 (Image Storage)
CLOUDFLARE_R2_ENDPOINT=https://account-id.r2.cloudflarestorage.com
CLOUDFLARE_R2_ACCESS_KEY_ID=your-access-key
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your-secret-key
CLOUDFLARE_R2_BUCKET=stuti-fitness-products
CLOUDFLARE_R2_PUBLIC_URL=https://images.yourdomain.com
```

### Code Example: Fetching Product with Images
```typescript
// Fetch from Supabase (gets product data + R2 URLs)
const { data: product } = await supabase
  .from('products')
  .select(`
    id,
    name,
    price,
    description,
    images:product_images(image_url, alt_text)
  `)
  .eq('slug', 'product-slug')
  .single();

// Render in React component
<div>
  <h1>{product.name}</h1>
  <p>₹{product.price}</p>
  
  {/* Images are fetched from R2 */}
  {product.images.map(img => (
    <img 
      key={img.image_url}
      src={img.image_url}  // R2 URL
      alt={img.alt_text}
    />
  ))}
</div>
```

---

## ✅ Summary

### What Supabase Does:
1. ✅ Stores product data (name, price, description)
2. ✅ Stores user accounts and authentication
3. ✅ Stores orders and cart items
4. ✅ Stores **image URLs** (not the images themselves)
5. ✅ Provides Row Level Security (RLS)
6. ✅ Provides real-time subscriptions

### What Cloudflare R2 Does:
1. ✅ Stores actual image files
2. ✅ Delivers images via CDN (fast)
3. ✅ Provides public URLs for images
4. ✅ Handles image uploads
5. ✅ Zero bandwidth costs (unlimited egress)

### How They Work Together:
1. **Supabase** stores the product info and **R2 image URL**
2. **R2** stores the actual image file
3. **Next.js** fetches data from Supabase
4. **Browser** fetches images from R2
5. **Customer** sees a fast, beautiful website!

---

**Think of it as**: Supabase is the **brain** (data), R2 is the **photo album** (images), and your Next.js app is the **face** (what users see).

---

## 🎯 Next Steps

1. ✅ Set up Supabase (database + auth)
2. ✅ Set up Cloudflare R2 (image storage)
3. ✅ Deploy database schema to Supabase
4. ✅ Upload sample images to R2
5. ✅ Insert sample products with R2 URLs
6. ✅ Test the website!

**Total Setup Time**: ~1 hour  
**Total Monthly Cost**: ₹0 (free tier)  
**Result**: Production-ready e-commerce platform! 🚀
