# 🔧 Supabase Backend Setup

## ⚠️ Current Issue

Your Supabase database connection failed because the database host `db.aumrfaqjtaqmvmsuutoo.supabase.co` cannot be resolved.

### Why This Happens:
- ✅ Your Supabase project exists and is active
- ❌ The direct database connection is not available or not enabled
- 💡 You need to use the **Connection Pooler** URL instead

## 🚀 Quick Setup (Recommended)

### Option 1: Interactive Setup Assistant

Run the setup assistant to automatically configure your connection:

```bash
node setup-supabase-credentials.js
```

This will:
- Guide you through entering your credentials
- Test the connection
- Automatically create the `.env` file
- Show you the next steps

### Option 2: Manual Setup

1. **Go to your Supabase Dashboard**: https://app.supabase.com
2. **Select your project**
3. **Get your credentials**:

#### A. Database Connection String
- Go to: **Settings** → **Database**
- Find: **Connection string** section
- Select: **Connection pooling** (recommended)
- Mode: Choose **Transaction** or **Session**
- Copy the connection string, it should look like:
  ```
  postgresql://postgres.xxx:[YOUR-PASSWORD]@aws-0-xxx.pooler.supabase.com:6543/postgres
  ```
  OR (if direct connection is enabled):
  ```
  postgresql://postgres:[YOUR-PASSWORD]@db.xxx.supabase.co:5432/postgres
  ```
- Replace `[YOUR-PASSWORD]` with: `Diona188`

#### B. API Keys
- Go to: **Settings** → **API**
- Copy:
  - **Project URL**: `https://aumrfaqjtaqmvmsuutoo.supabase.co`
  - **Anon/Public Key**: (looks like `eyJhbGciOi...`)
  - **Service Role Key**: (keep this secret!)

4. **Create/Update `.env` file**:

Create a file named `.env` in the `BE` folder with this content:

```env
# Supabase Project URL
SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co

# API Keys (get from Settings → API)
SUPABASE_ANON_KEY=your_actual_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_actual_service_role_key_here

# Database Connection (use the FULL connection string from Supabase)
DATABASE_URL=postgresql://postgres.xxx:[YOUR-PASSWORD]@aws-0-xxx.pooler.supabase.com:6543/postgres

# Server Configuration
PORT=4000

# JWT Secret
JWT_SECRET=your-secret-key-here-change-in-production
```

5. **Run Migration**:

```bash
npm run migrate
```

This will create all necessary database tables.

6. **Start the Server**:

```bash
npm start
```

## 📋 Database Tables That Will Be Created

The migration will create these tables in your Supabase database:

- ✅ `users` - User accounts and profiles
- ✅ `attendances` - Attendance records
- ✅ `leave_requests` - Leave/time-off requests
- ✅ `daily_reports` - Daily work reports
- ✅ `daily_report_edit_requests` - Edit requests for reports
- ✅ `attendance_status_requests` - Attendance correction requests
- ✅ `notifications` - System notifications
- ✅ `settings` - Application settings
- ✅ `payroll_settings` - Payroll configuration per user
- ✅ `user_holiday_settings` - User-specific holiday settings
- ✅ `user_time_settings` - User-specific time settings
- ✅ `device_scan_records` - Device attendance logs

## 🔍 Testing Your Connection

### Test 1: Check if project is accessible
```bash
node test-supabase-api.js
```

### Test 2: Test database connection
```bash
node test-supabase-direct.js
```

## 🆘 Troubleshooting

### Problem: "getaddrinfo ENOTFOUND db.xxx.supabase.co"

**Solution**: Use the **Connection Pooling** URL instead of direct connection.

1. In Supabase Dashboard → Settings → Database
2. Look for "Connection Pooling" section (not "Connection String")
3. The URL should start with `aws-0-` or similar

### Problem: "Connection pooler not found"

**Solution**: Your Supabase project might not have connection pooling enabled.

1. Check if your Supabase project is on a free tier (pooling might be limited)
2. Try enabling direct connections in Settings → Database
3. Wait a few minutes for DNS to propagate

### Problem: "Unable to connect to database"

**Solution**: Check these items:

1. ✅ Project is not paused (check Supabase dashboard)
2. ✅ Password is correct (default: `Diona188`)
3. ✅ Connection string is complete and correct
4. ✅ SSL is enabled (should be automatic)

### Problem: "API key is invalid"

**Solution**: 

1. Make sure you copied the full API key (they're very long!)
2. No extra spaces or quotes
3. Get a fresh key from Settings → API

## 📚 Additional Resources

- [Supabase Database Connections Guide](https://supabase.com/docs/guides/database/connecting-to-postgres)
- [Connection Pooling](https://supabase.com/docs/guides/database/connecting-to-postgres#connection-pooler)

## 🎯 What's Included

This backend includes:

- **Authentication System**: User login/registration with JWT
- **Attendance Management**: Check-in/out, break tracking
- **Leave Management**: Request and approve time off
- **Daily Reports**: Submit and review daily work reports
- **Payroll System**: Configurable salary and deductions
- **Settings Management**: Customizable work hours and holidays
- **Device Integration**: Support for attendance devices

## 📞 Need Help?

If you continue having issues:

1. Check that your Supabase project is fully provisioned (not paused)
2. Verify you're using the Connection Pooling URL (not direct connection)
3. Make sure your API keys are correct
4. Try running: `node setup-supabase-credentials.js` for interactive setup

---

**Next Steps**: Once connected, run `npm run migrate` to set up all database tables! 🚀

