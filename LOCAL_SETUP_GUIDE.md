# 🚀 Local Backend Setup Guide

## Quick Start - 3 Cara Mudah

### 🥇 Cara 1: Double-Click Script (PALING MUDAH!)

**Windows:**
1. Double-click: **`start-local.bat`**
2. Done! Backend akan jalan otomatis di port 4000 ✅

**Mac/Linux:**
1. Open terminal
2. Run: `bash start-local.sh`
3. Done! ✅

Script akan otomatis:
- ✅ Check .env file (create if not exists)
- ✅ Install dependencies jika belum
- ✅ Start server di port 4000

---

### 🥈 Cara 2: NPM Commands

```bash
cd BE

# Install dependencies (first time only)
npm install

# Start server
npm start

# Or development mode (auto-reload)
npm run dev
```

---

### 🥉 Cara 3: Manual dengan Node

```bash
cd BE

# Install dependencies
npm install

# Run server directly
node server.js
```

---

## ✅ Server Started Successfully

Kalau berhasil, akan muncul:

```
════════════════════════════════════════════════════════════════
 🚀 Backend Server Starting...
════════════════════════════════════════════════════════════════

 📍 URL: http://localhost:4000
 📍 API: http://localhost:4000/api

 👤 Default Login:
    Username: admin
    Password: admin123

════════════════════════════════════════════════════════════════

DB connected
Server running on 4000
```

---

## 🔧 Environment Variables

File `.env` akan dibuat otomatis dengan config ini:

```env
PORT=4000

DATABASE_URL=postgresql://postgres.aumrfaqjtaqmvmsuutoo:Diona188@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres

SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co
SUPABASE_ANON_KEY=your_key_here

JWT_SECRET=hredia-secret-key-2024
```

**Jika perlu update:** Edit file `.env` di folder BE

---

## 🧪 Test Backend

### Test 1: Health Check
Open browser: http://localhost:4000

Response:
```json
{"message":"Absensi API"}
```

### Test 2: Login Test
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin123\"}"
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "admin"
  }
}
```

### Test 3: Test Script
```bash
cd BE
node test-backend-running.js
```

---

## 🛠️ Available Commands

```bash
# Start server (production mode)
npm start

# Start in development mode (auto-reload)
npm run dev

# Stop server (if running in background)
npm run server:stop

# Restart server
npm run server:restart

# Check server status
npm run server:status

# Run database migration
npm run migrate

# Test backend
npm run test-backend

# Test device config API
node test-device-config-api.js

# Test auto-detect IP
node test-auto-ip-biometric.js
```

---

## 📊 Port Information

| Service | Port | URL |
|---------|------|-----|
| Backend API | 4000 | http://localhost:4000 |
| Frontend (if running) | 3000 | http://localhost:3000 |

**Note:** Frontend akan connect ke `http://localhost:4000/api`

---

## 🔥 Troubleshooting

### Problem: Port 4000 already in use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::4000
```

**Solution:**
```bash
# Option 1: Stop existing server
npm run server:stop

# Option 2: Kill process manually
netstat -ano | findstr :4000
taskkill /F /PID <PID>

# Option 3: Use different port
# Edit .env: PORT=4001
```

---

### Problem: Database connection error

**Error:**
```
DB connection error
```

**Solution:**
1. Check `.env` file exists
2. Verify `DATABASE_URL` is correct
3. Test connection:
   ```bash
   npm run check-status
   ```

---

### Problem: Dependencies not installed

**Error:**
```
Cannot find module 'express'
```

**Solution:**
```bash
npm install
```

---

### Problem: Migration not run

**Error:**
```
Table 'users' doesn't exist
```

**Solution:**
```bash
npm run migrate
```

---

## 🎯 Complete Local Setup Flow

### First Time Setup:

```bash
# 1. Go to BE folder
cd BE

# 2. Run start script (will auto-install dependencies)
# Windows:
start-local.bat

# Mac/Linux:
bash start-local.sh

# That's it! Server will start automatically
```

### Daily Usage:

```bash
# Just run the script again!
# Windows:
start-local.bat

# Mac/Linux:
bash start-local.sh
```

---

## 📁 Project Structure

```
BE/
├── start-local.bat         ← Double-click to start (Windows)
├── start-local.sh          ← Run to start (Mac/Linux)
├── server.js              ← Main server file
├── package.json           ← Dependencies and scripts
├── .env                   ← Environment variables (auto-created)
├── config/
│   └── database.js        ← Database configuration
├── models/                ← Database models
├── routes/                ← API routes
├── controllers/           ← Business logic
└── middleware/            ← Authentication, etc.
```

---

## 🌐 Connect Frontend to Backend

### Frontend `.env` file:

```env
VITE_API_URL=http://localhost:4000/api
```

### Test connection:

```javascript
// In frontend
fetch('http://localhost:4000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    username: 'admin',
    password: 'admin123'
  })
})
```

---

## ✅ Checklist

- [ ] Backend folder exists
- [ ] Double-click `start-local.bat` (Windows) atau run `bash start-local.sh` (Mac/Linux)
- [ ] Dependencies installed automatically
- [ ] .env file created automatically
- [ ] Server started on port 4000
- [ ] Test http://localhost:4000 (should show "Absensi API")
- [ ] Default admin login works

---

## 🎉 Done!

Backend sekarang jalan di **http://localhost:4000**

**API Endpoints:** http://localhost:4000/api/*

**Default Admin:**
- Username: `admin`
- Password: `admin123`

---

## 📖 More Info

- **Server Management:** See `SERVER_MANAGEMENT.md`
- **Device Config:** See `DEVICE_CONFIG_GUIDE.md`
- **Biometric Auto-IP:** See `BIOMETRIC_AUTO_IP.md`
- **Complete Setup:** See `SETUP_COMPLETE_SUCCESS.md`

---

**Quick Start: Just double-click `start-local.bat` and you're good to go!** 🚀

