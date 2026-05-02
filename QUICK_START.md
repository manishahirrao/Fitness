# Quick Start Guide - Stuti Creation Fitness

This guide will help you get the project running locally in under 30 minutes.

## ⚡ Prerequisites Checklist

Before starting, ensure you have:

- [ ] Node.js 20+ installed (`node --version`)
- [ ] npm installed (`npm --version`)
- [ ] Git installed
- [ ] A code editor (VS Code recommended)
- [ ] A Supabase account (free tier)
- [ ] A Razorpay account (test mode)

## 🚀 Step-by-Step Setup

### Step 1: Install Dependencies (2 minutes)

```bash
cd stuti-creation-fitness
npm install
```

### Step 2: Set Up Supabase (10 minutes)

1. **Create a Supabase Project**:
   - Go to [supabase.com](https://supabase.com)
   - Click "New Project"
   - Choose **Mumbai (ap-south-1)** region
   - Set a strong database password
   - Wait for project to be ready (~2 minutes)

2. **Get Your Credentials**:
   - Go to Project Settings → API
   - Copy:
     - Project URL
     - `anon` public key
     - `service_role` secret key (click "Reveal" first)

3. **Run Database Schema**:
   - Go to SQL Editor in Supabase dashboard
   - Click "New Query"
   - Copy entire contents of `supabase/schema.sql`
   - Paste and click "Run"
   - Wait for success message

4. **Enable Auth Providers**:
   - Go to Authentication → Providers
   - Enable "Email" provider
   - (Optional) Enable "Google" provider with your OAuth credentials

### Step 3: Configure Environment Variables (5 minutes)

1. Copy the example file:
```bash
cp .env.local.example .env.local
```

2. Edit `.env.local` and add your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

3. For now, leave other services with placeholder values (we'll set them up later)

### Step 4: Start Development Server (1 minute)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

You should see the default Next.js page. ✅

### Step 5: Verify Setup (2 minutes)

1. **Check TypeScript compilation**:
```bash
npm run type-check
```
Should complete without errors.

2. **Check linting**:
```bash
npm run lint
```
Should complete without errors.

3. **Test Supabase connection**:
   - The middleware should be working
   - Try accessing `/admin` - you should be redirected to `/login`

## 🎉 Success!

Your development environment is now ready! You can start building features.

## 🔧 Optional: Set Up Additional Services

### Razorpay (for payments)

1. Sign up at [razorpay.com](https://razorpay.com)
2. Go to Settings → API Keys
3. Generate Test Keys
4. Add to `.env.local`:
```env
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_secret_here
```

### Cloudflare R2 (for image storage)

1. Sign up at [cloudflare.com](https://cloudflare.com)
2. Go to R2 → Create Bucket
3. Name it `stuti-creation-fitness`
4. Go to Manage R2 API Tokens → Create API Token
5. Add to `.env.local`:
```env
CLOUDFLARE_R2_ENDPOINT=https://xxxxx.r2.cloudflarestorage.com
CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key
CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_key
CLOUDFLARE_R2_BUCKET=stuti-creation-fitness
```

### Upstash Redis (for caching)

1. Sign up at [upstash.com](https://upstash.com)
2. Create a Redis database (free tier)
3. Copy REST URL and Token
4. Add to `.env.local`:
```env
UPSTASH_REDIS_REST_URL=https://xxxxx.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_token
```

### Resend (for emails)

1. Sign up at [resend.com](https://resend.com)
2. Go to API Keys → Create API Key
3. Add to `.env.local`:
```env
RESEND_API_KEY=re_xxxxx
```

## 📚 Next Steps

Now that your environment is set up:

1. **Read the documentation**:
   - [README.md](README.md) - Full project documentation
   - [PROJECT_STATUS.md](PROJECT_STATUS.md) - Current implementation status
   - [.kiro/specs/fitness-website/tasks.md](.kiro/specs/fitness-website/tasks.md) - Detailed task list

2. **Start building features**:
   - Begin with authentication pages (login, register)
   - Then build the core layout (header, footer)
   - Follow the task list in order

3. **Install shadcn/ui components as needed**:
```bash
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add card
# ... etc
```

## 🆘 Troubleshooting

### "Module not found" errors
```bash
rm -rf node_modules package-lock.json
npm install
```

### Supabase connection errors
- Verify your `.env.local` has correct credentials
- Check that your Supabase project is active
- Ensure you're using the correct region (Mumbai)

### TypeScript errors
```bash
npm run type-check
```
Fix any type errors before continuing.

### Port 3000 already in use
```bash
# Kill the process using port 3000
# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# On Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

## 💡 Pro Tips

1. **Use VS Code extensions**:
   - ESLint
   - Prettier
   - Tailwind CSS IntelliSense
   - TypeScript and JavaScript Language Features

2. **Enable auto-save** in your editor to see changes instantly

3. **Keep the terminal open** to see build errors and warnings

4. **Use the browser console** to debug client-side issues

5. **Check Supabase logs** for database and auth issues

## 📞 Need Help?

- Check the [README.md](README.md) for detailed documentation
- Review the [requirements](.kiro/specs/fitness-website/requirements.md) and [design](.kiro/specs/fitness-website/design.md) documents
- Contact the development team

---

**Happy Coding! 🚀**
