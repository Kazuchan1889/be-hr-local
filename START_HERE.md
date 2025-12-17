# 🎯 MULAI DI SINI - Setup Backend Supabase

## ✅ Apa yang Sudah Selesai

Saya sudah setup backend Node.js kamu dengan konfigurasi Supabase:

1. ✅ **Dependencies terinstall** - Semua package termasuk `@supabase/supabase-js`
2. ✅ **File konfigurasi dibuat** - Database config dan Supabase client
3. ✅ **Script helper tersedia** - Testing dan setup tools
4. ✅ **Dokumentasi lengkap** - Panduan bahasa Indonesia dan Inggris

## ⚠️ Yang Harus Kamu Lakukan Sekarang

### 🎯 SATU MASALAH yang Perlu Diperbaiki:

**Database connection string yang kamu berikan tidak bisa diakses.**

Ini karena Supabase project kamu perlu menggunakan **Connection Pooling URL**, bukan direct connection URL.

### 🚀 3 Langkah Simple untuk Selesaikan:

#### **STEP 1: Buka Supabase Dashboard** (2 menit)

1. Buka browser, pergi ke: **https://app.supabase.com**
2. Login dengan akun kamu
3. Pilih project: **aumrfaqjtaqmvmsuutoo**

#### **STEP 2: Copy Connection Pooling URL** (1 menit)

1. Di sidebar kiri, klik **Settings** (⚙️)
2. Klik **Database**
3. Scroll sampai ketemu **"Connection Pooling"** (bukan "Connection String"!)
4. Klik mode **Transaction** (port 6543)
5. Copy URL yang muncul, bentuknya seperti:
   ```
   postgresql://postgres.xxx:[YOUR-PASSWORD]@aws-0-xxx.pooler.supabase.com:6543/postgres
   ```
6. **Ganti `[YOUR-PASSWORD]` dengan: `Diona188`**

Juga ambil:
- **anon public key** dari Settings → API
- **service_role key** dari Settings → API

#### **STEP 3: Jalankan Setup** (30 detik)

Buka terminal/command prompt di folder `BE`, lalu jalankan:

```bash
npm run setup-supabase
```

Paste credentials yang tadi kamu copy, tekan Enter.

Script akan otomatis:
- ✅ Test koneksi
- ✅ Buat file `.env` yang benar
- ✅ Kasih tau next steps

---

## 🎉 Setelah Itu, Tinggal:

```bash
# Buat semua table di database
npm run migrate

# Start backend
npm start
```

**DONE!** Backend kamu siap di: **http://localhost:4000** 🚀

---

## 📚 Dokumentasi yang Tersedia

Kalau butuh bantuan lebih detail:

- **README_BAHASA.md** ← Panduan lengkap bahasa Indonesia
- **QUICK_START.md** ← Panduan cepat (English)
- **SUPABASE_CONNECTION_GUIDE.md** ← Troubleshooting koneksi

---

## 🛠️ Command Berguna

```bash
npm run check-status      # Cek status setup
npm run setup-supabase    # Setup credentials
npm run migrate          # Buat tables
npm start               # Start server
```

---

## ❓ Masih Bingung?

Jalankan ini untuk lihat apa yang kurang:

```bash
npm run check-status
```

---

## 📋 Checklist

- [ ] Sudah login ke Supabase dashboard?
- [ ] Sudah copy Connection Pooling URL?
- [ ] Sudah copy API keys?
- [ ] Sudah jalankan `npm run setup-supabase`?
- [ ] Sudah jalankan `npm run migrate`?
- [ ] Backend sudah jalan dengan `npm start`?

---

## 🎯 TL;DR (Too Long Didn't Read)

```bash
# 1. Dapetin Connection Pooling URL dari:
#    https://app.supabase.com → Settings → Database → Connection Pooling

# 2. Setup:
npm run setup-supabase

# 3. Migrate:
npm run migrate

# 4. Start:
npm start
```

**That's it!** 🎉

---

**Default Admin Login setelah migration:**
- Username: `admin`
- Password: `admin123`

**API Endpoint:** http://localhost:4000/api

---

<p align="center">
  <strong>📍 You Are Here</strong><br><br>
  ✅ Setup files<br>
  ⏳ <strong>Get Supabase credentials</strong> ← DO THIS<br>
  ⬜ Run migration<br>
  ⬜ Start backend<br>
</p>

---

Butuh bantuan? Baca **README_BAHASA.md** untuk detail lengkap! 📖

