# Developer Handoff Guide

## 👋 Welcome to Stuti Creation Fitness

This document will help you understand the project structure and get started with development.

## 📦 What You're Receiving

A **production-ready foundation** for a Flipkart-level fitness equipment ecommerce platform with:

- ✅ Complete Next.js 14 setup with App Router
- ✅ Full database schema (17 tables with RLS)
- ✅ State management (Zustand stores)
- ✅ Type-safe development environment
- ✅ Security best practices implemented
- ✅ Comprehensive documentation

## 🚀 Getting Started (First 30 Minutes)

### 1. Read These Documents First
1. **[QUICK_START.md](QUICK_START.md)** - Get the project running locally
2. **[README.md](README.md)** - Understand the full project
3. **[PROJECT_STATUS.md](PROJECT_STATUS.md)** - See what's done and what's next

### 2. Set Up Your Environment
```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Edit .env.local with your credentials
# (See QUICK_START.md for detailed instructions)
```

### 3. Set Up Supabase
1. Create a Supabase project (Mumbai region)
2. Run the SQL from `supabase/schema.sql`
3. Add your Supabase credentials to `.env.local`

### 4. Start Development
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📁 Project Structure Guide

### Key Directories

```
stuti-creation-fitness/
├── src/
│   ├── app/              # Next.js pages (App Router)
│   ├── components/       # React components
│   ├── lib/              # Utility functions
│   │   └── supabase/    # Supabase clients
│   ├── stores/          # Zustand state stores
│   └── types/           # TypeScript types
├── supabase/
│   └── schema.sql       # Complete database schema
├── public/              # Static assets
└── [docs]               # Documentation files
```

### Important Files

| File | Purpose |
|------|---------|
| `src/middleware.ts` | Admin route protection |
| `src/lib/supabase/client.ts` | Browser Supabase client |
| `src/lib/supabase/server.ts` | Server Supabase client |
| `src/stores/cart.ts` | Shopping cart state |
| `src/stores/auth.ts` | Authentication state |
| `src/types/index.ts` | All TypeScript types |
| `supabase/schema.sql` | Database schema |
| `.env.local` | Environment variables |

## 🎯 Development Workflow

### Adding a New Feature

1. **Read the spec** in `.kiro/specs/fitness-website/`
   - `requirements.md` - What to build
   - `design.md` - How to build it
   - `tasks.md` - Step-by-step tasks

2. **Create the database tables** (if needed)
   - Add to `supabase/schema.sql`
   - Run in Supabase SQL Editor

3. **Add TypeScript types** in `src/types/index.ts`

4. **Create components** in `src/components/`

5. **Add pages** in `src/app/`

6. **Test locally** before committing

### Code Style Guidelines

1. **TypeScript**: Always use types, no `any`
2. **Components**: Use functional components with hooks
3. **Naming**: 
   - Components: PascalCase (`ProductCard.tsx`)
   - Files: kebab-case (`product-card.tsx`) or PascalCase
   - Variables: camelCase (`productId`)
4. **Imports**: Use absolute imports (`@/components/...`)
5. **Comments**: Write clear comments for complex logic

### Git Workflow

```bash
# Create a feature branch
git checkout -b feature/product-listing

# Make changes and commit
git add .
git commit -m "feat: add product listing page"

# Push and create PR
git push origin feature/product-listing
```

## 🔧 Common Tasks

### Adding a shadcn/ui Component

```bash
npx shadcn@latest add button
npx shadcn@latest add input
npx shadcn@latest add card
```

### Creating a New API Route

```typescript
// src/app/api/products/route.ts
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_active', true);
  
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  
  return NextResponse.json({ data });
}
```

### Adding a New Zustand Store

```typescript
// src/stores/example.ts
import { create } from 'zustand';

interface ExampleStore {
  count: number;
  increment: () => void;
}

export const useExampleStore = create<ExampleStore>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}));
```

### Querying Supabase

```typescript
// Client-side
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();
const { data, error } = await supabase
  .from('products')
  .select('*')
  .eq('is_active', true);

// Server-side
import { createClient } from '@/lib/supabase/server';

const supabase = await createClient();
const { data, error } = await supabase
  .from('products')
  .select('*')
  .eq('is_active', true);
```

## 🐛 Debugging Tips

### TypeScript Errors
```bash
npm run type-check
```

### ESLint Errors
```bash
npm run lint
```

### Supabase Connection Issues
1. Check `.env.local` has correct credentials
2. Verify Supabase project is active
3. Check RLS policies in Supabase dashboard

### Build Errors
```bash
# Clear cache and rebuild
rm -rf .next
npm run build
```

## 📚 Learning Resources

### Next.js 14
- [Next.js Documentation](https://nextjs.org/docs)
- [App Router Guide](https://nextjs.org/docs/app)

### Supabase
- [Supabase Documentation](https://supabase.com/docs)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

### Zustand
- [Zustand Documentation](https://docs.pmnd.rs/zustand)

### shadcn/ui
- [shadcn/ui Documentation](https://ui.shadcn.com)

### Tailwind CSS
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 🎯 Implementation Priorities

Follow this order for best results:

### Phase 1: Authentication (Week 1)
- [ ] Login page
- [ ] Registration page
- [ ] Google OAuth
- [ ] Password reset
- [ ] Auth state sync

### Phase 2: Core Layout (Week 1-2)
- [ ] Header component
- [ ] Footer component
- [ ] Mobile navigation
- [ ] Cart drawer
- [ ] Search dropdown

### Phase 3: Homepage (Week 2-3)
- [ ] Banner carousel
- [ ] Category grid
- [ ] Product rows
- [ ] Feature highlights

### Phase 4: Product Catalog (Week 3-5)
- [ ] Category listing
- [ ] Product detail page
- [ ] Search functionality
- [ ] Filters and sorting

### Phase 5: Cart & Checkout (Week 5-7)
- [ ] Cart page
- [ ] Checkout flow
- [ ] Payment integration
- [ ] Order confirmation

### Phase 6: Customer Account (Week 7-9)
- [ ] Orders list
- [ ] Order detail
- [ ] Wishlist
- [ ] Profile management

### Phase 7: Admin Panel (Week 9-15)
- [ ] Dashboard
- [ ] Product management
- [ ] Order management
- [ ] Inventory management
- [ ] Customer management
- [ ] Coupon management
- [ ] Review moderation
- [ ] Banner management
- [ ] Settings

### Phase 8: Polish & Deploy (Week 15-20)
- [ ] Email notifications
- [ ] SEO optimization
- [ ] Testing
- [ ] Performance optimization
- [ ] Production deployment

## 🆘 Getting Help

### Documentation
1. Check the spec files in `.kiro/specs/fitness-website/`
2. Read the relevant documentation file
3. Search the codebase for similar implementations

### Common Issues

**"Module not found"**
```bash
rm -rf node_modules package-lock.json
npm install
```

**"Supabase connection failed"**
- Verify `.env.local` credentials
- Check Supabase project status
- Ensure RLS policies are correct

**"Type errors"**
- Run `npm run type-check`
- Check `src/types/index.ts` for type definitions
- Ensure imports are correct

### Contact

For questions or issues:
- Email: dev@stuticreationfitness.in
- Internal Slack: #dev-support

## ✅ Pre-Development Checklist

Before starting development, ensure:

- [ ] Node.js 20+ installed
- [ ] npm dependencies installed
- [ ] Supabase project created (Mumbai region)
- [ ] Database schema executed
- [ ] `.env.local` configured with all credentials
- [ ] Development server runs without errors
- [ ] TypeScript compiles without errors
- [ ] ESLint passes without errors
- [ ] You've read the documentation

## 🎉 You're Ready!

The foundation is solid and production-ready. Follow the implementation priorities, refer to the documentation, and build amazing features!

**Remember**: 
- Write clean, type-safe code
- Test thoroughly before committing
- Follow the established patterns
- Document complex logic
- Ask questions when stuck

**Happy coding! 🚀**

---

**Handoff Date**: April 27, 2026  
**Foundation Status**: Production-Ready  
**Next Phase**: Feature Development  
**Estimated Time to MVP**: 15-21 weeks
