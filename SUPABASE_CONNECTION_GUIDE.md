# Supabase Connection Guide

## Current Issue
The database host `db.aumrfaqjtaqmvmsuutoo.supabase.co` cannot be resolved. This is a common issue with Supabase projects.

## Solution Options

### Option 1: Get the Correct Connection String from Supabase Dashboard

1. Go to https://app.supabase.com
2. Select your project
3. Go to **Settings** → **Database**
4. Look for **Connection string** section
5. Choose one of these modes:
   - **Session mode** (recommended for migrations): Port 5432
   - **Transaction mode** (recommended for serverless): Port 6543
   
6. Copy the **Connection Pooling** URL that looks like:
   ```
   postgresql://postgres.xxx:[PASSWORD]@aws-0-xxx.pooler.supabase.com:6543/postgres
   ```
   OR
   ```
   postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres
   ```

7. Replace the password placeholder with your actual password: `Diona188`

### Option 2: Enable Direct Connections

1. Go to https://app.supabase.com
2. Select your project
3. Go to **Settings** → **Database**
4. Scroll to **Connection Pooling**
5. Make sure **Enable direct connections** is turned ON
6. Wait a few minutes for the DNS to propagate

### Option 3: Use Supabase Client Library (Already Available)

Instead of direct PostgreSQL connections, you can use Supabase's client library which works through the API:

```javascript
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://aumrfaqjtaqmvmsuutoo.supabase.co',
  'YOUR_SUPABASE_ANON_KEY'
);
```

## What to Do Next

### Step 1: Get Your Connection Credentials

Please go to your Supabase dashboard and get:

1. **Connection Pooling URL** (from Settings → Database)
2. **Anon/Public Key** (from Settings → API)
3. **Service Role Key** (from Settings → API) - Keep this secret!

### Step 2: Check Project Status

Make sure your Supabase project is:
- ✅ Not paused (check the dashboard)
- ✅ Fully provisioned (database should show as "Active")
- ✅ Has direct connections enabled (if using direct PostgreSQL)

### Step 3: Update Environment Variables

Once you have the correct connection string, update your `.env` file with the proper values.

## Current Configuration

Your `.env` file currently has:
```
DB_HOST=db.aumrfaqjtaqmvmsuutoo.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASS=Diona188
```

You need to either:
1. Get the correct database host from the Supabase dashboard
2. Or use the connection pooler URL
3. Or enable direct connections in Supabase settings

## Testing Connection

After updating your credentials, run:
```bash
npm run migrate
```

This will create all necessary tables in your Supabase database.

