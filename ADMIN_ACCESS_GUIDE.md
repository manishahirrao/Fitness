# Admin Access Guide
## How to Access Admin Panel

**Last Updated**: May 2, 2026

---

## ✅ Auto-Redirect Feature (NEW!)

Your login system now **automatically detects admin users** and redirects them to the admin dashboard!

### How It Works:

1. **Admin/Manager Login**:
   - Login at: `http://localhost:3000/login`
   - System checks your role
   - If role = `admin` or `manager`
   - **Automatically redirects to**: `/admin` dashboard

2. **Customer Login**:
   - Login at: `http://localhost:3000/login`
   - System checks your role
   - If role = `customer`
   - Redirects to: `/` (homepage)

3. **With Redirect Parameter**:
   - If URL has `?redirect=/some-page`
   - Goes to that page regardless of role
   - Example: `/login?redirect=/checkout` → goes to checkout

---

## 🔑 How to Access Admin Panel

### Method 1: Login (Automatic)
1. Go to: `http://localhost:3000/login`
2. Enter your admin email and password
3. Click "Sign in"
4. **Automatically redirected to admin dashboard!** ✅

### Method 2: Direct URL
1. Make sure you're logged in
2. Type in browser: `http://localhost:3000/admin`
3. Press Enter
4. Admin dashboard loads ✅

### Method 3: From Header Menu
1. Login to your account
2. Click on your profile picture/name (top right)
3. Dropdown menu appears
4. Click **"Admin Panel"** (blue link at bottom)
5. Admin dashboard loads ✅

---

## 👤 User Roles Explained

### Customer (Default)
- **Role**: `customer`
- **Access**: Storefront only
- **Can do**:
  - Browse products
  - Add to cart
  - Place orders
  - View order history
  - Write reviews
- **Cannot do**:
  - Access admin panel
  - Manage products
  - View all orders

### Manager
- **Role**: `manager`
- **Access**: Admin panel + Storefront
- **Can do**:
  - Everything customers can do
  - Access admin dashboard
  - Manage products
  - Manage orders
  - View analytics
  - Manage inventory
- **Cannot do**:
  - Change user roles
  - Delete other admins

### Admin (Full Access)
- **Role**: `admin`
- **Access**: Everything
- **Can do**:
  - Everything managers can do
  - Change user roles
  - Manage admins
  - Access all features
  - Configure settings

---

## 🔧 How to Make Someone Admin

### Via Supabase Dashboard

1. **Go to Supabase**:
   - Visit: https://supabase.com
   - Open your project

2. **Open Table Editor**:
   - Click **Table Editor** (left sidebar)
   - Select **profiles** table

3. **Find User**:
   - Search for user by email
   - Click on the row

4. **Change Role**:
   - Click on `role` field
   - Change from `customer` to `admin` or `manager`
   - Press Enter to save

5. **User Must Re-login**:
   - User needs to log out and log back in
   - New role will take effect

### Via SQL

```sql
-- Make user admin by email
UPDATE profiles 
SET role = 'admin' 
WHERE email = 'user@example.com';

-- Make user manager by email
UPDATE profiles 
SET role = 'manager' 
WHERE email = 'user@example.com';

-- Verify the change
SELECT id, email, full_name, role 
FROM profiles 
WHERE email = 'user@example.com';
```

---

## 🚨 Troubleshooting

### "Can't access /admin - redirected to homepage"

**Problem**: You're logged in but can't access admin panel

**Solutions**:

1. **Check your role**:
   ```sql
   SELECT email, role FROM profiles WHERE email = 'your-email@example.com';
   ```
   - Should show `admin` or `manager`
   - If shows `customer`, update it

2. **Clear browser cache**:
   - Press Ctrl+Shift+Delete
   - Clear cookies and cache
   - Close browser
   - Open again and login

3. **Log out and log back in**:
   - Click profile → Logout
   - Login again
   - Try accessing `/admin`

4. **Check middleware**:
   - Middleware checks role on every request
   - If role is wrong, you'll be redirected
   - Update role in database

### "Admin Panel link not showing in menu"

**Problem**: Dropdown menu doesn't show "Admin Panel" link

**Cause**: Your role is not `admin` or `manager`

**Solution**:
1. Check role in database
2. Update to `admin` or `manager`
3. Log out and log back in
4. Link should appear

### "Automatically redirected to homepage after login"

**Problem**: Login works but goes to homepage, not admin

**Cause**: Role is `customer`

**Solution**:
1. Update role to `admin` in database
2. Log out
3. Log back in
4. Should redirect to `/admin` automatically

---

## 📊 Admin Panel Features

Once you access the admin panel, you'll see:

### Dashboard (`/admin`)
- Revenue statistics
- Order counts
- Low stock alerts
- Recent orders
- Quick actions

### Products (`/admin/products`)
- View all products
- Add new products
- Edit products
- Delete products
- Manage images

### Orders (`/admin/orders`)
- View all orders
- Filter by status
- Update order status
- Add tracking info
- View order details

### Inventory (`/admin/inventory`)
- View stock levels
- Update stock
- Low stock alerts
- Out of stock items

### Categories (`/admin/categories`)
- Manage categories
- Add/edit/delete
- Organize hierarchy

### Coupons (`/admin/coupons`)
- Create discount coupons
- Set expiry dates
- Usage limits
- Track usage

### Reviews (`/admin/reviews`)
- Moderate reviews
- Approve/reject
- Reply to reviews
- Delete spam

### Banners (`/admin/banners`)
- Manage homepage banners
- Upload images
- Set display order
- Schedule banners

---

## 🔐 Security Notes

### Role-Based Access Control (RBAC)

The system uses multiple layers of security:

1. **Middleware** (`src/middleware.ts`):
   - Checks every request to `/admin`
   - Verifies user is logged in
   - Checks role is `admin` or `manager`
   - Redirects if not authorized

2. **Layout** (`src/app/admin/layout.tsx`):
   - Double-checks authentication
   - Verifies role again
   - Redirects if unauthorized

3. **Database RLS** (Row Level Security):
   - Supabase policies
   - Prevents unauthorized data access
   - Even if someone bypasses frontend

### Best Practices

✅ **DO**:
- Use strong passwords
- Log out when done
- Keep admin credentials secure
- Regularly review admin users
- Use manager role for staff

❌ **DON'T**:
- Share admin credentials
- Use admin account for testing
- Give admin access unnecessarily
- Leave admin session open
- Use weak passwords

---

## 📱 Mobile Access

Admin panel works on mobile devices:

1. **Login on mobile**:
   - Same auto-redirect works
   - Responsive design
   - Touch-friendly interface

2. **Access from menu**:
   - Tap profile icon
   - Tap "Admin Panel"
   - Dashboard loads

3. **Features**:
   - All features work on mobile
   - Optimized for small screens
   - Easy navigation

---

## 🎯 Quick Reference

### URLs
- **Login**: `/login`
- **Admin Dashboard**: `/admin`
- **Products**: `/admin/products`
- **Orders**: `/admin/orders`
- **Inventory**: `/admin/inventory`

### Roles
- **customer**: Storefront only
- **manager**: Admin access (limited)
- **admin**: Full access

### Access Methods
1. Auto-redirect after login (NEW!)
2. Direct URL: `/admin`
3. Header menu: Profile → Admin Panel

---

## ✅ Summary

**What Changed**:
- ✅ Login now auto-detects admin role
- ✅ Admins automatically go to `/admin`
- ✅ Customers go to homepage
- ✅ Admin link in header menu
- ✅ Works on mobile

**How to Access**:
1. Login with admin account
2. Automatically redirected to admin dashboard
3. Or click "Admin Panel" in profile menu
4. Or type `/admin` in URL

**Your admin access is now seamless!** 🎉

---

**Last Updated**: May 2, 2026  
**Status**: Auto-redirect enabled ✅
