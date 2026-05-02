# Environment Variables Explained
## Complete Guide to All Services

**Last Updated**: May 2, 2026

---

## 📋 Overview

Your project uses various services for different functionalities. This guide explains:
- What each service does
- Whether it's currently used in the project
- When you need it
- How much it costs
- How to set it up

---

## 🔴 REQUIRED Services (Must Have)

### 1. Supabase (Database + Storage + Auth)

**Environment Variables:**
```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
```

**What it does:**
- **Database**: PostgreSQL database for all your data
- **Storage**: Image storage for product photos
- **Authentication**: User login/signup system
- **Real-time**: Live updates (not used yet)

**Used in project:** ✅ **YES - Core functionality**

**Where it's used:**
- All database queries (products, orders, users)
- Image storage (product images, banners)
- User authentication (login, signup)
- Admin panel data
- Customer account data

**Cost:**
- **Free tier**: ₹0/month
  - 500MB database
  - 1GB storage
  - 2GB bandwidth
  - 50,000 monthly active users
- **Pro**: $25/month (~₹2,000/month) when you grow

**When to upgrade:**
- Database > 500MB
- Storage > 1GB
- Bandwidth > 2GB/month

**Setup:** ✅ Already done!

---

### 2. Razorpay (Payment Gateway)

**Environment Variables:**
```bash
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=your_secret_key
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

**What it does:**
- Process online payments
- Accept credit/debit cards
- UPI payments
- Net banking
- Wallets (Paytm, PhonePe, etc.)
- COD (Cash on Delivery)

**Used in project:** ✅ **YES - Payment processing**

**Where it's used:**
- `/api/payment/create-order` - Creates payment order
- `/api/payment/verify` - Verifies payment
- `/api/webhooks/razorpay` - Handles payment events
- Checkout page - Payment UI

**Cost:**
- **Setup**: Free
- **Transaction fee**: 2% per transaction
- **Example**: ₹1,000 order = ₹20 fee

**When you need it:**
- **Immediately** if accepting online payments
- **Can skip** if only doing COD initially

**Setup steps:**
1. Sign up at razorpay.com
2. Complete KYC (1-2 days)
3. Get API keys
4. Add to environment variables
5. Configure webhook

**Status:** ⚠️ **Not configured yet**

---

### 3. Site URL

**Environment Variable:**
```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

**What it does:**
- Base URL for your website
- Used for redirects
- Used for email links
- Used for SEO

**Used in project:** ✅ **YES - Core configuration**

**Where it's used:**
- Authentication redirects
- Email links
- Social sharing
- Sitemap generation
- SEO metadata

**Cost:** Free (just configuration)

**Setup:**
- **Development**: `http://localhost:3000`
- **Production**: `https://your-domain.com`

**Status:** ✅ **Already configured**

---

## 🟡 RECOMMENDED Services (Should Have)

### 4. Resend (Email Service)

**Environment Variable:**
```bash
RESEND_API_KEY=re_xxxxx
```

**What it does:**
- Send transactional emails
- Order confirmations
- Password reset emails
- Welcome emails
- Order status updates

**Used in project:** ⚠️ **Partially implemented**

**Where it's used (code exists but not active):**
- Order confirmation emails
- Password reset
- Welcome emails
- Order status updates

**Cost:**
- **Free tier**: 100 emails/day
- **Paid**: $20/month for 50,000 emails

**When you need it:**
- **Soon** - For better customer experience
- **Not critical** - Can launch without it
- **Recommended** - Within first month

**Setup steps:**
1. Sign up at resend.com
2. Verify domain (optional)
3. Get API key
4. Add to environment variables
5. Test email sending

**Status:** ⚠️ **Code ready, not configured**

---

## 🟢 OPTIONAL Services (Nice to Have)

### 5. Upstash Redis (Caching)

**Environment Variables:**
```bash
UPSTASH_REDIS_REST_URL=https://xxxxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_token
```

**What it does:**
- Cache frequently accessed data
- Speed up page loads
- Reduce database queries
- Session storage

**Used in project:** ❌ **NO - Not implemented**

**Where it could be used:**
- Cache product listings
- Cache category data
- Cache homepage data
- Rate limiting
- Session management

**Cost:**
- **Free tier**: 10,000 commands/day
- **Paid**: $0.20 per 100K commands

**When you need it:**
- **Later** - When site gets slow
- **Not needed** - For first 1,000 users
- **Optional** - Performance optimization

**Benefits:**
- 10x faster page loads
- Reduced database load
- Better user experience

**Status:** ❌ **Not needed now**

---

### 6. Upstash QStash (Job Queue)

**Environment Variables:**
```bash
QSTASH_TOKEN=your_token
QSTASH_CURRENT_SIGNING_KEY=your_key
QSTASH_NEXT_SIGNING_KEY=your_next_key
```

**What it does:**
- Background job processing
- Scheduled tasks
- Retry failed operations
- Async processing

**Used in project:** ❌ **NO - Not implemented**

**Where it could be used:**
- Send emails in background
- Process large orders
- Generate reports
- Cleanup old data
- Send notifications

**Cost:**
- **Free tier**: 500 messages/day
- **Paid**: $1 per 100K messages

**When you need it:**
- **Much later** - When processing gets slow
- **Not needed** - For MVP
- **Optional** - Advanced feature

**Status:** ❌ **Not needed now**

---

### 7. Shiprocket (Shipping Integration)

**Environment Variables:**
```bash
SHIPROCKET_EMAIL=your_email
SHIPROCKET_PASSWORD=your_password
```

**What it does:**
- Automated shipping labels
- Courier partner integration
- Tracking numbers
- Shipping rate calculation
- Pickup scheduling

**Used in project:** ❌ **NO - Not implemented**

**Where it could be used:**
- Auto-generate shipping labels
- Calculate shipping costs
- Track shipments
- Schedule pickups
- Manage returns

**Cost:**
- **Free** to sign up
- **Pay per shipment** (varies by courier)
- **Example**: ₹30-50 per shipment

**When you need it:**
- **Later** - When shipping volume increases
- **Not needed** - Can ship manually initially
- **Recommended** - After 50+ orders/month

**Manual alternative:**
- Print shipping labels manually
- Use courier website directly
- Add tracking numbers manually

**Status:** ❌ **Not needed now**

---

### 8. Sentry (Error Tracking)

**Environment Variable:**
```bash
NEXT_PUBLIC_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
```

**What it does:**
- Track JavaScript errors
- Monitor performance
- Get error notifications
- Debug production issues
- Track user sessions

**Used in project:** ⚠️ **Partially configured**

**Where it's used:**
- Automatic error capture
- Performance monitoring
- Error notifications

**Cost:**
- **Free tier**: 5,000 errors/month
- **Paid**: $26/month for 50K errors

**When you need it:**
- **Recommended** - Before production launch
- **Not critical** - Can add later
- **Useful** - For debugging production issues

**Setup steps:**
1. Sign up at sentry.io
2. Create project
3. Get DSN
4. Add to environment variables
5. Deploy

**Status:** ⚠️ **Configured but not active**

---

## 📊 Service Priority Matrix

### Launch Day (Must Have)
1. ✅ **Supabase** - Database, storage, auth
2. ✅ **Site URL** - Basic configuration
3. ⚠️ **Razorpay** - If accepting online payments

### Week 1 (Should Have)
4. ⚠️ **Resend** - Email notifications
5. ⚠️ **Sentry** - Error tracking

### Month 1 (Nice to Have)
6. ❌ **Upstash Redis** - Caching (if slow)
7. ❌ **Shiprocket** - Shipping (if volume high)

### Later (Optional)
8. ❌ **Upstash QStash** - Background jobs
9. ❌ **Other services** - As needed

---

## 💰 Cost Breakdown

### Minimum Cost (MVP)
```
Supabase:     ₹0/month (free tier)
Vercel:       ₹0/month (free tier)
Domain:       ₹83/month (₹1,000/year)
Razorpay:     2% per transaction
─────────────────────────────────
Total:        ₹83/month + 2% per sale
```

### Recommended Setup (Month 1)
```
Supabase:     ₹0/month
Vercel:       ₹0/month
Domain:       ₹83/month
Razorpay:     2% per transaction
Resend:       ₹0/month (free tier)
Sentry:       ₹0/month (free tier)
─────────────────────────────────
Total:        ₹83/month + 2% per sale
```

### Growing Business (After 6 months)
```
Supabase Pro: ₹2,000/month
Vercel Pro:   ₹1,600/month
Domain:       ₹83/month
Razorpay:     2% per transaction
Resend:       ₹1,600/month
Sentry:       ₹2,000/month
Redis:        ₹400/month
─────────────────────────────────
Total:        ₹7,683/month + 2% per sale
```

---

## 🎯 What You Need RIGHT NOW

### For Local Development
```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

**That's it!** Everything else is optional.

### For Production Launch
```bash
# Add these to Vercel
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_SITE_URL=https://your-domain.com

# Add if accepting online payments
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_xxxxx
RAZORPAY_KEY_SECRET=your_secret
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret
```

---

## 🔧 How to Add Services Later

### Adding Razorpay (When ready for payments)
1. Sign up at razorpay.com
2. Complete KYC
3. Get API keys
4. Add to Vercel environment variables
5. Redeploy

### Adding Resend (When ready for emails)
1. Sign up at resend.com
2. Get API key
3. Add to Vercel environment variables
4. Redeploy
5. Test email sending

### Adding Redis (When site gets slow)
1. Sign up at upstash.com
2. Create Redis database
3. Get connection URL and token
4. Add to Vercel environment variables
5. Implement caching in code
6. Redeploy

---

## ❓ FAQ

### Q: Can I launch without Razorpay?
**A:** Yes! You can accept COD (Cash on Delivery) only initially. Add Razorpay when ready for online payments.

### Q: Do I need email service immediately?
**A:** No, but recommended. Without it, customers won't get order confirmations. You can manually send emails initially.

### Q: What about Redis caching?
**A:** Not needed for MVP. Add it when you have 1,000+ daily visitors and pages load slowly.

### Q: Should I use Shiprocket?
**A:** Not initially. Ship manually using courier websites. Add Shiprocket when you have 50+ orders/month.

### Q: Is Sentry necessary?
**A:** Recommended but not critical. It helps catch errors in production. Can add anytime.

---

## 🚀 Launch Checklist

### Minimum Viable Product (MVP)
- [x] Supabase configured
- [x] Site URL set
- [ ] Razorpay configured (if online payments)
- [ ] Domain purchased
- [ ] Deployed to Vercel

### Enhanced Launch
- [ ] Resend configured (emails)
- [ ] Sentry configured (error tracking)
- [ ] Custom domain
- [ ] SSL certificate (automatic with Vercel)

### Growth Phase
- [ ] Redis caching
- [ ] Shiprocket integration
- [ ] QStash for background jobs
- [ ] Analytics (Google Analytics)

---

## 📞 Support Links

- **Supabase**: https://supabase.com/docs
- **Razorpay**: https://razorpay.com/docs
- **Resend**: https://resend.com/docs
- **Upstash**: https://upstash.com/docs
- **Shiprocket**: https://shiprocket.in/docs
- **Sentry**: https://docs.sentry.io

---

## ✅ Summary

**Currently Used:**
- ✅ Supabase (database, storage, auth)
- ✅ Site URL (configuration)
- ✅ Razorpay (code ready, needs keys)

**Not Used (Optional):**
- ❌ Resend (code ready, not configured)
- ❌ Redis (not implemented)
- ❌ QStash (not implemented)
- ❌ Shiprocket (not implemented)
- ❌ Sentry (configured but not active)

**You can launch with just Supabase!** Everything else can be added later as you grow.

---

**Last Updated**: May 2, 2026  
**Status**: Ready for MVP Launch ✅
