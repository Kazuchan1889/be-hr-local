# 🛠️ Server Management Guide

## 🎯 Quick Commands

### Start Server
```bash
npm start
# Server akan jalan di foreground (bisa di-stop dengan Ctrl+C)
```

### Start Server in Background
```bash
npm run server:start
# Server jalan di background, tidak menggunakan terminal
```

### Stop Server
```bash
npm run server:stop
# Stop server yang jalan di background
```

### Restart Server
```bash
npm run server:restart
# Stop dan start ulang server
```

### Check Server Status
```bash
npm run server:status
# Cek apakah server sedang jalan
```

### Development Mode (Auto-reload)
```bash
npm run dev
# Server akan restart otomatis kalau ada perubahan file
```

---

## 🚨 Troubleshooting

### Problem: Port Already in Use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::4000
```

**Solusi:**

**Option 1: Stop server yang jalan**
```bash
npm run server:stop
npm start
```

**Option 2: Manual kill process**
```bash
# Cek process yang menggunakan port 4000
netstat -ano | findstr :4000

# Kill process (ganti 1234 dengan PID yang muncul)
taskkill /F /PID 1234

# Start server lagi
npm start
```

**Option 3: Ganti port**
Edit file `.env`:
```env
PORT=5000
```
Lalu start server lagi.

---

### Problem: Database Connection Error

**Error:**
```
DB connection error
```

**Solusi:**
1. Cek file `.env` sudah benar
2. Test koneksi database:
   ```bash
   npm run check-status
   ```
3. Pastikan Supabase project tidak di-pause

---

### Problem: Server Crashes

**Solusi:**
1. Lihat error message di terminal
2. Restart server:
   ```bash
   npm run server:restart
   ```
3. Kalau masih error, cek log atau jalankan di foreground:
   ```bash
   npm start
   ```

---

## 📊 Check What's Running

### Check if server is running:
```bash
npm run server:status
```

### Check which process uses port 4000:
```bash
netstat -ano | findstr :4000
```

### Check all Node.js processes:
```bash
tasklist | findstr node
```

---

## 🔄 Common Workflows

### Development Workflow
```bash
# 1. Start in dev mode
npm run dev

# File akan auto-reload saat ada perubahan
# Press Ctrl+C untuk stop
```

### Production Workflow
```bash
# 1. Start in background
npm run server:start

# 2. Check status
npm run server:status

# 3. Test backend
npm run test-backend

# 4. When need to stop
npm run server:stop
```

### Restart After Changes
```bash
# Quick restart
npm run server:restart

# Or manual
npm run server:stop
npm run server:start
```

---

## 🌐 Access Backend

### URLs:
- **Backend:** http://localhost:4000
- **API:** http://localhost:4000/api

### Test in Browser:
```
http://localhost:4000
```

### Test with curl:
```bash
curl http://localhost:4000
```

### Test Login:
```bash
curl -X POST http://localhost:4000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"admin\",\"password\":\"admin123\"}"
```

---

## 💡 Tips

### 1. Always Check Status First
Before starting server:
```bash
npm run server:status
```

### 2. Use Dev Mode During Development
```bash
npm run dev
# Auto-reload saat file berubah
```

### 3. Use Background Mode for Production
```bash
npm run server:start
# Tidak menggunakan terminal, jalan terus
```

### 4. Check Logs
Kalau server crash atau error, jalankan di foreground untuk lihat log:
```bash
npm start
```

---

## 📋 Command Reference

| Command | Description |
|---------|-------------|
| `npm start` | Start server (foreground) |
| `npm run dev` | Start with auto-reload |
| `npm run server:start` | Start in background |
| `npm run server:stop` | Stop background server |
| `npm run server:restart` | Restart server |
| `npm run server:status` | Check server status |
| `npm run test-backend` | Test if backend is working |
| `npm run check-status` | Check full system status |

---

## 🔧 Environment Variables

File `.env`:

```env
# Port untuk server (default: 4000)
PORT=4000

# Database connection
DATABASE_URL=postgresql://...

# JWT Secret
JWT_SECRET=your-secret-key
```

Setelah ubah `.env`, restart server:
```bash
npm run server:restart
```

---

## ❓ FAQ

**Q: Server tidak mau start, error port already in use?**
A: Run `npm run server:stop` dulu, baru `npm start`

**Q: Bagaimana cara lihat log server?**
A: Jalankan `npm start` di foreground, log akan muncul di terminal

**Q: Server crash terus, kenapa?**
A: Cek database connection dengan `npm run check-status`

**Q: Bagaimana stop server yang jalan di background?**
A: Run `npm run server:stop`

**Q: Mau ganti port, gimana?**
A: Edit `.env`, ubah `PORT=4000` ke port lain, lalu restart

---

**Need more help?** Check `SETUP_COMPLETE_SUCCESS.md` untuk dokumentasi lengkap!

