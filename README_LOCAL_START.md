# 🚀 Start Backend Local - Port 4000

## ⚡ Quick Start (1 Step!)

### Windows:
```
1. Double-click: start-local.bat
2. Done! ✅
```

### Mac/Linux:
```bash
bash start-local.sh
```

---

## 📋 Apa yang Dilakukan Script?

Script `start-local.bat` / `start-local.sh` akan otomatis:

### 1. Check Environment ✅
- Cek file `.env` ada atau tidak
- Jika tidak ada, buat otomatis dengan config default

### 2. Check Dependencies ✅
- Cek folder `node_modules` ada atau tidak
- Jika tidak ada, run `npm install` otomatis

### 3. Start Server ✅
- Run `npm start`
- Server jalan di port 4000
- Siap menerima request!

---

## ✅ Server Running Successfully

Kalau berhasil, di terminal akan muncul:

```
╔═══════════════════════════════════════════════════════════════╗
║              Starting Backend Server - Port 4000               ║
╚═══════════════════════════════════════════════════════════════╝

[1/3] Checking environment...
✅ .env file exists

[2/3] Checking dependencies...
✅ Dependencies already installed

[3/3] Starting server...

════════════════════════════════════════════════════════════════
 🚀 Backend Server Starting...
════════════════════════════════════════════════════════════════

 📍 URL: http://localhost:4000
 📍 API: http://localhost:4000/api

 👤 Default Login:
    Username: admin
    Password: admin123

════════════════════════════════════════════════════════════════

Press Ctrl+C to stop the server

DB connected
Server running on 4000
```

---

## 🧪 Test Backend

### Test 1: Browser
Open: http://localhost:4000

**Expected:**
```json
{"message":"Absensi API"}
```

### Test 2: Test Script
```bash
node test-backend-running.js
```

**Expected:**
```
✅ Backend is running!
🔗 Backend URL: http://localhost:4000
```

### Test 3: Login Test (Postman/cURL)
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"admin\",\"password\":\"admin123\"}"
```

**Expected:**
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

---

## 🔧 Manual Commands (Alternative)

Jika tidak ingin pakai script, bisa manual:

### First Time Setup:
```bash
cd BE
npm install
npm run migrate
npm start
```

### Daily Usage:
```bash
cd BE
npm start
```

### Development Mode (Auto-reload):
```bash
cd BE
npm run dev
```

---

## 🛑 Stop Server

### Option 1: If running in terminal
```
Press: Ctrl + C
```

### Option 2: If running in background
```bash
npm run server:stop
```

### Option 3: Manual kill
```bash
# Find process
netstat -ano | findstr :4000

# Kill process (replace PID)
taskkill /F /PID <PID>
```

---

## 📊 Available Ports

| Service | Port | URL |
|---------|------|-----|
| **Backend API** | **4000** | **http://localhost:4000** |
| Frontend (Vite) | 3000 | http://localhost:3000 |
| Middleware (if any) | 8190 | http://localhost:8190 |

---

## 🔗 API Endpoints

Base URL: `http://localhost:4000/api`

### Authentication:
- `POST /api/auth/login` - Login

### Users:
- `GET /api/users` - Get all users (admin)
- `POST /api/users` - Create user (admin)

### Attendance:
- `POST /api/attendances` - Check in/out
- `GET /api/attendances` - Get attendance records

### Device (Biometric):
- `POST /api/device/info` - Get device info
- `POST /api/device/person/add` - Add person
- `GET /api/device-config/network-info` - Auto-detect IP

### Device Config:
- `GET /api/device-config` - Get device configs
- `POST /api/device-config` - Create device config

**Full API docs:** See `ARCHITECTURE.md`

---

## 🌐 Connect Frontend

### Frontend `.env`:
```env
VITE_API_URL=http://localhost:4000/api
```

### Frontend akan connect ke:
```
http://localhost:4000/api/auth/login
http://localhost:4000/api/users
http://localhost:4000/api/attendances
etc.
```

---

## 🐛 Troubleshooting

### Problem: Port already in use

```bash
npm run server:stop
# Then start again
start-local.bat
```

### Problem: Database connection error

Check `.env` file:
```env
DATABASE_URL=postgresql://...
```

Test connection:
```bash
npm run check-status
```

### Problem: Migration not run

```bash
npm run migrate
```

### Problem: Dependencies not installed

```bash
npm install
```

---

## 📁 Important Files

```
BE/
├── start-local.bat          ← Double-click to start (Windows)
├── start-local.sh           ← Run to start (Mac/Linux)
├── START_BACKEND_LOCAL.txt  ← Quick reference
├── LOCAL_SETUP_GUIDE.md     ← This file
├── server.js                ← Main server
├── package.json             ← Scripts & dependencies
└── .env                     ← Environment variables
```

---

## ✅ Checklist

- [ ] Go to BE folder
- [ ] Double-click `start-local.bat` (Windows) or run `bash start-local.sh` (Mac/Linux)
- [ ] Wait for "Server running on 4000"
- [ ] Test: http://localhost:4000
- [ ] Try login: admin / admin123
- [ ] Backend ready! ✅

---

## 🎉 Done!

**Backend jalan di:** http://localhost:4000

**Default admin:**
- Username: `admin`
- Password: `admin123`

**Frontend connect to:** `http://localhost:4000/api`

---

## 📖 More Documentation

- `START_BACKEND_LOCAL.txt` - Quick reference
- `SERVER_MANAGEMENT.md` - Server management commands
- `DEVICE_CONFIG_GUIDE.md` - Device configuration
- `BIOMETRIC_AUTO_IP.md` - Auto-detect IP feature
- `ARCHITECTURE.md` - System architecture

---

**Quick Start: Just double-click `start-local.bat`!** 🚀

