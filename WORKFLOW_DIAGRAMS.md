# Workflow Diagrams: Supabase + Cloudflare R2

## 🎬 Scenario 1: Customer Views Homepage

```
┌─────────────┐
│   Customer  │
│   Browser   │
└──────┬──────┘
       │
       │ 1. GET https://stuticreationfitness.in
       ↓
┌──────────────────────────────────────────────┐
│         Vercel (Next.js Server)              │
│                                              │
│  2. Execute getHomepageData()                │
│     ↓                                        │
│  3. Query Supabase:                          │
│     SELECT * FROM categories                 │
│     SELECT * FROM products WHERE featured    │
│     SELECT * FROM banners                    │
└──────┬───────────────────────────────────────┘
       │
       │ 4. SQL Query
       ↓
┌──────────────────────────────────────────────┐
│           Supabase Database                  │
│                                              │
│  Returns:                                    │
│  {                                           │
│    categories: [                             │
│      {                                       │
│        name: "Dumbbells",                    │
│        image_url: "https://r2.../dumb.webp"  │
│      }                                       │
│    ],                                        │
│    products: [                               │
│      {                                       │
│        name: "5kg Dumbbell",                 │
│        price: 1499,                          │
│        images: [                             │
│          "https://r2.../product-1.webp"      │
│        ]                                     │
│      }                                       │
│    ]                                         │
│  }                                           │
└──────┬───────────────────────────────────────┘
       │
       │ 5. Return data with R2 URLs
       ↓
┌──────────────────────────────────────────────┐
│         Vercel (Next.js Server)              │
│                                              │
│  6. Render HTML:                             │
│     <img src="https://r2.../dumb.webp" />    │
│     <img src="https://r2.../product-1.webp"/>│
└──────┬───────────────────────────────────────┘
       │
       │ 7. Send HTML to browser
       ↓
┌──────────────────────────────────────────────┐
│           Customer Browser                   │
│                                              │
│  8. Parse HTML, see <img> tags               │
│  9. Make requests for images:                │
│     GET https://r2.../dumb.webp              │
│     GET https://r2.../product-1.webp         │
└──────┬───────────────────────────────────────┘
       │
       │ 10. Fetch images
       ↓
┌──────────────────────────────────────────────┐
│         Cloudflare R2 Storage                │
│                                              │
│  11. Return image files:                     │
│      dumb.webp (binary data)                 │
│      product-1.webp (binary data)            │
└──────┬───────────────────────────────────────┘
       │
       │ 12. Images delivered
       ↓
┌──────────────────────────────────────────────┐
│           Customer Browser                   │
│                                              │
│  13. Display images                          │
│  14. Customer sees beautiful homepage! ✨    │
└──────────────────────────────────────────────┘
```

**Key Points:**
- Supabase stores **data** (product info + image URLs)
- R2 stores **files** (actual images)
- Browser fetches data from Supabase, images from R2
- Two separate systems working together!

---

## 🛒 Scenario 2: Customer Adds Product to Cart

```
┌─────────────┐
│   Customer  │
│   Browser   │
└──────┬──────┘
       │
       │ 1. Click "Add to Cart" button
       ↓
┌──────────────────────────────────────────────┐
│      Client-Side (React/Zustand)             │
│                                              │
│  2. Update Zustand cart store:               │
│     addToCart({ productId: 1, quantity: 2 }) │
│                                              │
│  3. Save to localStorage (instant)           │
│     localStorage.setItem('cart', ...)        │
│                                              │
│  4. If user is logged in:                    │
│     POST /api/cart/sync                      │
└──────┬───────────────────────────────────────┘
       │
       │ 5. API request (if logged in)
       ↓
┌──────────────────────────────────────────────┐
│         Vercel API Route                     │
│         /api/cart/sync                       │
│                                              │
│  6. Verify user authentication               │
│  7. Insert into Supabase:                    │
│     INSERT INTO cart_items                   │
│     (user_id, product_id, quantity)          │
│     VALUES (user.id, 1, 2)                   │
└──────┬───────────────────────────────────────┘
       │
       │ 8. SQL INSERT
       ↓
┌──────────────────────────────────────────────┐
│           Supabase Database                  │
│                                              │
│  cart_items table:                           │
│  ┌────────┬────────────┬──────────┬─────┐   │
│  │ id     │ user_id    │ product  │ qty │   │
│  ├────────┼────────────┼──────────┼─────┤   │
│  │ 1      │ abc-123    │ 1        │ 2   │   │
│  └────────┴────────────┴──────────┴─────┘   │
│                                              │
│  9. Row inserted successfully                │
└──────┬───────────────────────────────────────┘
       │
       │ 10. Success response
       ↓
┌──────────────────────────────────────────────┐
│           Customer Browser                   │
│                                              │
│  11. Show toast: "Added to cart!"            │
│  12. Update cart badge: (2 items)            │
│  13. Cart drawer opens                       │
└──────────────────────────────────────────────┘
```

**Key Points:**
- Cart state stored in **Zustand** (instant updates)
- Cart also synced to **Supabase** (persistent across devices)
- No images involved in this flow
- Fast user experience!

---

## 📤 Scenario 3: Admin Uploads Product Image

```
┌─────────────┐
│    Admin    │
│   Browser   │
└──────┬──────┘
       │
       │ 1. Select image file (product-photo.jpg)
       │ 2. Click "Upload"
       ↓
┌──────────────────────────────────────────────┐
│      Admin Panel (React)                     │
│                                              │
│  3. Create FormData:                         │
│     formData.append('files', file)           │
│     formData.append('folder', 'products')    │
│                                              │
│  4. POST /api/admin/upload                   │
└──────┬───────────────────────────────────────┘
       │
       │ 5. Upload request with image file
       ↓
┌──────────────────────────────────────────────┐
│         Vercel API Route                     │
│         /api/admin/upload/route.ts           │
│                                              │
│  6. Verify admin authentication:             │
│     - Check Supabase session                 │
│     - Verify user role = 'admin'             │
│                                              │
│  7. Validate image:                          │
│     - Check file type (JPEG/PNG/WebP)        │
│     - Check file size (< 5MB)                │
│                                              │
│  8. Process image with Sharp:                │
│     - Convert to WebP                        │
│     - Compress (85% quality)                 │
│     - Generate blur placeholder              │
│                                              │
│  9. Generate unique filename:                │
│     products/1234567890-uuid.webp            │
│                                              │
│  10. Upload to R2:                           │
│      uploadImageToR2(file, options)          │
└──────┬───────────────────────────────────────┘
       │
       │ 11. PUT request with image data
       ↓
┌──────────────────────────────────────────────┐
│         Cloudflare R2 Storage                │
│                                              │
│  12. Store image file:                       │
│      products/1234567890-uuid.webp           │
│                                              │
│  13. File stored successfully                │
│                                              │
│  Public URL:                                 │
│  https://images.yourdomain.com/              │
│         products/1234567890-uuid.webp        │
└──────┬───────────────────────────────────────┘
       │
       │ 14. Return success + public URL
       ↓
┌──────────────────────────────────────────────┐
│         Vercel API Route                     │
│                                              │
│  15. Return JSON response:                   │
│      {                                       │
│        success: true,                        │
│        data: {                               │
│          url: "https://r2.../uuid.webp",     │
│          key: "products/uuid.webp",          │
│          blurDataUrl: "data:image/..."       │
│        }                                     │
│      }                                       │
└──────┬───────────────────────────────────────┘
       │
       │ 16. JSON response
       ↓
┌──────────────────────────────────────────────┐
│      Admin Panel (React)                     │
│                                              │
│  17. Receive R2 URL                          │
│  18. Save product with image URL:            │
│      POST /api/admin/products                │
│      {                                       │
│        name: "5kg Dumbbell",                 │
│        price: 1499,                          │
│        image_url: "https://r2.../uuid.webp"  │
│      }                                       │
└──────┬───────────────────────────────────────┘
       │
       │ 19. Save product data
       ↓
┌──────────────────────────────────────────────┐
│           Supabase Database                  │
│                                              │
│  20. Insert product:                         │
│      INSERT INTO products (...)              │
│                                              │
│  21. Insert product image:                   │
│      INSERT INTO product_images              │
│      (product_id, image_url)                 │
│      VALUES (1, "https://r2.../uuid.webp")   │
│                                              │
│  products table:                             │
│  ┌────┬──────────────┬───────┐              │
│  │ id │ name         │ price │              │
│  ├────┼──────────────┼───────┤              │
│  │ 1  │ 5kg Dumbbell │ 1499  │              │
│  └────┴──────────────┴───────┘              │
│                                              │
│  product_images table:                       │
│  ┌────┬────────────┬─────────────────────┐  │
│  │ id │ product_id │ image_url           │  │
│  ├────┼────────────┼─────────────────────┤  │
│  │ 1  │ 1          │ https://r2.../uuid  │  │
│  └────┴────────────┴─────────────────────┘  │
└──────┬───────────────────────────────────────┘
       │
       │ 22. Success response
       ↓
┌──────────────────────────────────────────────┐
│      Admin Panel (React)                     │
│                                              │
│  23. Show success message:                   │
│      "Product created successfully!"         │
│                                              │
│  24. Product now visible on website! ✨      │
└──────────────────────────────────────────────┘
```

**Key Points:**
- Image file uploaded to **R2** (storage)
- Image URL saved to **Supabase** (database)
- Admin never sees the complexity
- Automatic optimization (WebP, compression)

---

## 🔄 Scenario 4: Customer Places Order

```
┌─────────────┐
│   Customer  │
│   Browser   │
└──────┬──────┘
       │
       │ 1. Click "Place Order"
       ↓
┌──────────────────────────────────────────────┐
│      Checkout Page (React)                   │
│                                              │
│  2. Collect order data:                      │
│     - Cart items                             │
│     - Delivery address                       │
│     - Payment method                         │
│                                              │
│  3. POST /api/orders/create                  │
│     {                                        │
│       items: [...],                          │
│       address: {...},                        │
│       payment_method: "razorpay"             │
│     }                                        │
└──────┬───────────────────────────────────────┘
       │
       │ 4. Create order request
       ↓
┌──────────────────────────────────────────────┐
│         Vercel API Route                     │
│         /api/orders/create                   │
│                                              │
│  5. Start Supabase transaction:              │
│     BEGIN TRANSACTION;                       │
│                                              │
│  6. Validate cart items:                     │
│     - Check stock availability               │
│     - Verify prices                          │
│                                              │
│  7. Create order:                            │
│     INSERT INTO orders                       │
│     (user_id, total, status)                 │
│     VALUES (user.id, 1499, 'pending')        │
│                                              │
│  8. Create order items:                      │
│     INSERT INTO order_items                  │
│     (order_id, product_id, quantity, price)  │
│                                              │
│  9. Decrement stock (atomic):                │
│     UPDATE products                          │
│     SET stock_quantity = stock_quantity - 2  │
│     WHERE id = 1                             │
│                                              │
│  10. Clear cart:                             │
│      DELETE FROM cart_items                  │
│      WHERE user_id = user.id                 │
│                                              │
│  11. COMMIT TRANSACTION;                     │
└──────┬───────────────────────────────────────┘
       │
       │ 12. All SQL operations
       ↓
┌──────────────────────────────────────────────┐
│           Supabase Database                  │
│                                              │
│  orders table:                               │
│  ┌────┬─────────┬───────┬─────────┐         │
│  │ id │ user_id │ total │ status  │         │
│  ├────┼─────────┼───────┼─────────┤         │
│  │ 1  │ abc-123 │ 1499  │ pending │         │
│  └────┴─────────┴───────┴─────────┘         │
│                                              │
│  order_items table:                          │
│  ┌────┬──────────┬────────────┬─────┬──────┐│
│  │ id │ order_id │ product_id │ qty │ price││
│  ├────┼──────────┼────────────┼─────┼──────┤│
│  │ 1  │ 1        │ 1          │ 2   │ 1499 ││
│  └────┴──────────┴────────────┴─────┴──────┘│
│                                              │
│  products table (stock updated):             │
│  ┌────┬──────────────┬───────┬───────┐      │
│  │ id │ name         │ stock │ price │      │
│  ├────┼──────────────┼───────┼───────┤      │
│  │ 1  │ 5kg Dumbbell │ 48    │ 1499  │      │
│  └────┴──────────────┴───────┴───────┘      │
│       (was 50, now 48 after order)          │
└──────┬───────────────────────────────────────┘
       │
       │ 13. Transaction committed
       ↓
┌──────────────────────────────────────────────┐
│         Vercel API Route                     │
│                                              │
│  14. Initiate payment with Razorpay          │
│  15. Return order details                    │
└──────┬───────────────────────────────────────┘
       │
       │ 16. Order created response
       ↓
┌──────────────────────────────────────────────┐
│           Customer Browser                   │
│                                              │
│  17. Redirect to payment page                │
│  18. Complete payment                        │
│  19. Show order confirmation! 🎉             │
└──────────────────────────────────────────────┘
```

**Key Points:**
- All operations in **Supabase transaction** (atomic)
- Stock decremented automatically
- Cart cleared after order
- No images involved in checkout
- Fast and reliable!

---

## 📊 Data Storage Comparison

### What Goes Where?

| Data Type | Stored In | Example | Size |
|-----------|-----------|---------|------|
| Product name | Supabase | "5kg Dumbbell Set" | ~50 bytes |
| Product price | Supabase | 1499 | 4 bytes |
| Product description | Supabase | "Premium dumbbells..." | ~500 bytes |
| **Image URL** | Supabase | "https://r2.../img.webp" | ~100 bytes |
| **Image file** | R2 | product-1.webp | ~200 KB |
| User email | Supabase | "user@example.com" | ~30 bytes |
| Order details | Supabase | Order #1, ₹1499 | ~200 bytes |
| Category image | R2 | category-1.webp | ~150 KB |
| Banner image | R2 | banner-1.webp | ~500 KB |

**Key Insight**: 
- Supabase stores **small text data** (KB)
- R2 stores **large binary files** (MB)
- Perfect separation of concerns!

---

## 🎯 Summary: The Big Picture

```
┌─────────────────────────────────────────────────────────────┐
│                    YOUR E-COMMERCE PLATFORM                  │
└─────────────────────────────────────────────────────────────┘
                              │
                              │
        ┌─────────────────────┴─────────────────────┐
        │                                           │
        ↓                                           ↓
┌───────────────────┐                    ┌──────────────────────┐
│    SUPABASE       │                    │   CLOUDFLARE R2      │
│   (Database)      │                    │   (Storage)          │
├───────────────────┤                    ├──────────────────────┤
│ • Product info    │                    │ • Product images     │
│ • Categories      │                    │ • Category images    │
│ • Orders          │                    │ • Banner images      │
│ • Users           │                    │ • User avatars       │
│ • Cart items      │                    │                      │
│ • Image URLs ←────┼────────────────────┼→ Actual image files  │
│                   │                    │                      │
│ Fast queries      │                    │ Fast CDN delivery    │
│ 500MB free        │                    │ 10GB free            │
│ 5GB bandwidth     │                    │ Unlimited bandwidth  │
└───────────────────┘                    └──────────────────────┘
```

**They work together perfectly:**
1. Supabase knows **what** the product is
2. R2 knows **what it looks like**
3. Your website combines both for a great experience!

---

**Next**: Follow `QUICK_START_R2.md` to set everything up! 🚀
