# ⚡ Quick Start Guide

## 🎯 3 Simple Steps to Connect Your Backend to Supabase

### 📍 You Are Here
✅ Dependencies installed  
✅ Configuration files ready  
⏳ **Need: Correct database connection URL**

---

## Step 1️⃣: Get Your Connection URL (2 minutes)

### Go to Supabase Dashboard
🌐 https://app.supabase.com → Login → Select your project

### Navigate to Database Settings
```
Sidebar Menu → Settings (⚙️) → Database
```

### Find "Connection Pooling" Section
Look for this section (scroll down if needed):

```
┌─────────────────────────────────────────────────┐
│  Connection Pooling                              │
├─────────────────────────────────────────────────┤
│  Mode: ● Transaction  ○ Session                 │
│                                                  │
│  Connection string:                              │
│  postgresql://postgres.xxx:[YOUR-PASSWORD]@     │
│  aws-0-xxx.pooler.supabase.com:6543/postgres   │
└─────────────────────────────────────────────────┘
```

### Copy and Update
1. Click the **copy** button
2. Replace `[YOUR-PASSWORD]` with: `Diona188`
3. Keep it handy for Step 2!

---

## Step 2️⃣: Get Your API Keys (1 minute)

### Still in Settings, click "API"
```
Settings → API
```

### Copy These Values:
- ✅ **Project URL**: `https://aumrfaqjtaqmvmsuutoo.supabase.co`
- ✅ **anon public**: `eyJ...` (long string)
- ✅ **service_role**: `eyJ...` (keep secret!)

---

## Step 3️⃣: Run Setup (30 seconds)

### Option A: Automatic Setup (Recommended) ⭐

Open terminal in the `BE` folder and run:

```bash
npm run setup-supabase
```

Follow the prompts and paste your credentials when asked.

### Option B: Manual Setup

Update the `.env` file in the `BE` folder:

```env
SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co
SUPABASE_ANON_KEY=paste_your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=paste_your_service_role_key_here
DATABASE_URL=paste_your_connection_pooling_url_here
PORT=4000
JWT_SECRET=change-this-in-production
```

---

## ✅ Done! Now Run These Commands:

```bash
# 1. Create database tables
npm run migrate

# 2. Start your backend
npm start
```

---

## 🎉 Success Indicators

You'll know it worked when you see:

```
✅ Database connected
✅ Created default admin -> username: admin password: admin123
✅ Database models synced
✅ Migration completed successfully!
```

---

## 🚨 Common Issues

### ❌ "getaddrinfo ENOTFOUND"
**Fix**: Make sure you're using the **Connection Pooling** URL (with `pooler.supabase.com`), NOT the direct connection URL.

### ❌ "Invalid connection string"
**Fix**: Make sure you replaced `[YOUR-PASSWORD]` with `Diona188` (no brackets!)

### ❌ "Project not found"
**Fix**: 
1. Check if your Supabase project is paused
2. Go to dashboard and click "Restore project" if needed

---

## 📚 More Help

- Detailed guide: `README_SUPABASE_SETUP.md`
- Full summary: `SETUP_SUMMARY.md`
- Connection help: `SUPABASE_CONNECTION_GUIDE.md`

---

## 🎯 What Comes Next?

Once your backend is running:

1. **Test the API**: http://localhost:4000
2. **Login as admin**:
   - Username: `admin`
   - Password: `admin123`
3. **Connect your frontend** to `http://localhost:4000/api`

---

**⏱️ Total time: ~5 minutes**

**Need help?** Check the detailed documentation files in this folder!

