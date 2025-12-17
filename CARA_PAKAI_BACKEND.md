# 📖 Cara Pakai Backend - Panduan Lengkap

## 🎯 3 Cara Start Backend

### 🥇 Cara 1: Double-Click Script (PALING MUDAH!)

**Windows:**
```
1. Cari file: start-local.bat
2. Double-click
3. Done! Server auto-start di port 4000 ✅
```

**Mac/Linux:**
```bash
chmod +x start-local.sh
./start-local.sh
```

**Benefits:**
- ✅ Auto-check .env file
- ✅ Auto-install dependencies
- ✅ Auto-start server
- ✅ Clear visual output

---

### 🥈 Cara 2: NPM Commands

```bash
cd BE

# First time
npm install

# Start server
npm start
```

**Output:**
```
DB connected
Server running on 4000
```

---

### 🥉 Cara 3: Node Langsung

```bash
cd BE
npm install
node server.js
```

---

## 🧪 Test Backend Jalan

### Test 1: Browser
Buka: **http://localhost:4000**

**Expected response:**
```json
{"message":"Absensi API"}
```

### Test 2: Pakai Script Test
```bash
cd BE
node test-backend-running.js
```

**Expected output:**
```
✅ Backend is running and accessible!
🔗 Backend URL: http://localhost:4000
🔗 API Base URL: http://localhost:4000/api
```

### Test 3: Test Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin123\"}"
```

**Expected response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "username": "admin",
    "name": "Admin",
    "role": "admin"
  }
}
```

---

## 🛑 Stop Backend

### Jika jalan di terminal (foreground):
```
Press: Ctrl + C
```

### Jika jalan di background:
```bash
npm run server:stop
```

### Manual kill process:
```bash
# Cek process di port 4000
netstat -ano | findstr :4000

# Kill process (ganti PID)
taskkill /F /PID <PID>
```

---

## 🔄 Restart Backend

### Quick restart:
```bash
npm run server:restart
```

### Manual:
```bash
npm run server:stop
npm start
```

---

## 📊 Check Status

```bash
npm run server:status
```

**Output kalau jalan:**
```
✅ Server is RUNNING
Process ID(s): 12345
🔗 Backend URL: http://localhost:4000
```

**Output kalau mati:**
```
❌ Server is NOT running
To start: npm run server:start
```

---

## 🛠️ Available Commands

### Server Management:
```bash
npm start                  # Start server (foreground)
npm run dev                # Dev mode (auto-reload)
npm run server:start       # Start in background
npm run server:stop        # Stop server
npm run server:restart     # Restart server
npm run server:status      # Check status
```

### Database:
```bash
npm run migrate            # Run database migration
npm run create-admin       # Create admin user
npm run check-status       # Full system check
```

### Testing:
```bash
npm run test-backend       # Test if backend running
node test-device-simple.js # Test device config API
node test-auto-ip-biometric.js # Test auto-detect IP
```

---

## 🌐 Backend Information

### URLs:
- **Backend:** http://localhost:4000
- **API Base:** http://localhost:4000/api

### Default Credentials:
- **Username:** `admin`
- **Password:** `admin123`

### Database:
- **Type:** PostgreSQL (Supabase)
- **Host:** aws-1-ap-southeast-1.pooler.supabase.com
- **Port:** 6543
- **Connection:** ✅ Connected

---

## 📱 Connect Frontend

### Frontend .env:
```env
VITE_API_URL=http://localhost:4000/api
```

### Test Connection dari Frontend:
```javascript
// Login test
const response = await fetch('http://localhost:4000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    username: 'admin',
    password: 'admin123'
  })
});

const data = await response.json();
console.log('Token:', data.token);
```

---

## 🎯 Workflow Sehari-hari

### Morning - Start Backend:
```bash
cd BE
start-local.bat    (Windows)
# atau
npm start
```

### During Development:
```bash
# Backend tetap jalan
# Buat changes di code
# Test di http://localhost:4000/api
```

### Evening - Stop Backend:
```bash
Ctrl + C    (jika di foreground)
# atau
npm run server:stop
```

---

## 🔧 Environment Variables

File `.env` di folder BE:

```env
# Server
PORT=4000

# Database (Supabase)
DATABASE_URL=postgresql://postgres.aumrfaqjtaqmvmsuutoo:Diona188@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres

# Supabase API
SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co
SUPABASE_ANON_KEY=your_key_here

# JWT Secret
JWT_SECRET=hredia-secret-key-2024
```

**Edit jika perlu**, lalu restart server.

---

## 📊 API Endpoints Available

### Auth:
- `POST /api/auth/login`

### Users:
- `GET /api/users` (admin)
- `POST /api/users` (admin)
- `GET /api/users/me`
- `PUT /api/users/me`

### Attendance:
- `POST /api/attendances`
- `GET /api/attendances`
- `POST /api/attendances/action`

### Leave:
- `POST /api/leaverequests`
- `GET /api/leaverequests`

### Reports:
- `POST /api/daily-reports`
- `GET /api/daily-reports`

### Device (Biometric):
- `POST /api/device/info` (auto-detect IP!)
- `POST /api/device/person/add`
- `GET /api/device-config/network-info`
- `POST /api/device-config`

**Full API list:** See `ARCHITECTURE.md`

---

## 🐛 Common Issues

### Issue 1: Port already in use
```
Error: listen EADDRINUSE :::4000
```

**Fix:**
```bash
npm run server:stop
npm start
```

### Issue 2: Database connection error
```
DB connection error
```

**Fix:**
1. Check `.env` file
2. Run: `npm run check-status`
3. Verify Supabase project active

### Issue 3: Dependencies not found
```
Cannot find module 'express'
```

**Fix:**
```bash
npm install
```

### Issue 4: Table doesn't exist
```
Table 'users' doesn't exist
```

**Fix:**
```bash
npm run migrate
```

---

## 📁 File Structure

```
BE/
├── start-local.bat          ← Double-click to start (Windows)
├── start-local.sh           ← Run to start (Mac/Linux)
├── START_BACKEND_LOCAL.txt  ← Quick reference
├── README_LOCAL_START.md    ← This file
├── CARA_PAKAI_BACKEND.md    ← Panduan lengkap
│
├── server.js               ← Main server file
├── package.json            ← Dependencies & scripts
├── .env                    ← Environment variables
│
├── config/
│   ├── database.js         ← Database config
│   └── supabase-client.js  ← Supabase client
│
├── models/                 ← Database models
├── routes/                 ← API routes
├── controllers/            ← Business logic
├── middleware/             ← Auth & validation
└── helpers/                ← Helper functions
```

---

## ✅ Success Indicators

Backend jalan dengan baik kalau:

- ✅ Terminal show: `DB connected`
- ✅ Terminal show: `Server running on 4000`
- ✅ Browser http://localhost:4000 return JSON
- ✅ Login API works
- ✅ No error messages

---

## 🎉 Tips

### Tip 1: Development Mode
```bash
npm run dev
```
Server akan auto-restart kalau ada perubahan code!

### Tip 2: Check Status Kapan Saja
```bash
npm run server:status
```

### Tip 3: Test Auto-Detect IP
```bash
node test-device-simple.js
```
Akan show local IP kamu: 192.168.0.17

### Tip 4: View Logs
Jalan server di foreground (tidak background) untuk lihat semua logs real-time.

---

## 🔗 Resources

- **Quick Start:** `START_BACKEND_LOCAL.txt`
- **Server Management:** `SERVER_MANAGEMENT.md`
- **Device Config:** `DEVICE_CONFIG_GUIDE.md`
- **Auto-Detect IP:** `BIOMETRIC_AUTO_IP.md`
- **Architecture:** `ARCHITECTURE.md`
- **Full Setup:** `SETUP_COMPLETE_SUCCESS.md`

---

## 🎯 Daily Workflow

```bash
# Morning: Start backend
cd BE
start-local.bat

# During work: Backend running
# Test APIs, develop features, etc.

# Evening: Stop backend
Ctrl + C
```

**That's it!** Simple! 🚀

---

## ✅ SIAP PAKAI!

**Backend sudah READY di port 4000!**

Tinggal:
1. Double-click `start-local.bat` (Windows) atau run `bash start-local.sh` (Mac/Linux)
2. Wait for "Server running on 4000"
3. Done! Backend siap digunakan! ✅

**No more kompleks setup! Just double-click and go!** 🎉

