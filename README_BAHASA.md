# 🎯 Setup Backend Node.js dengan Supabase

## 📌 Status Saat Ini

✅ **Sudah Selesai:**
- Dependencies sudah terinstall (`@supabase/supabase-js` dan lainnya)
- File konfigurasi sudah dibuat
- Script testing sudah siap
- Dokumentasi lengkap sudah tersedia

⚠️ **Yang Perlu Dilakukan:**
- Mendapatkan **Connection Pooling URL** yang benar dari dashboard Supabase
- Menjalankan migration untuk membuat table-table database

## 🔍 Masalah yang Ditemukan

Database host `db.aumrfaqjtaqmvmsuutoo.supabase.co` **tidak bisa diakses**.

**Penyebabnya:**
- Project Supabase kamu aktif ✅
- TAPI database direct connection tidak tersedia atau belum diaktifkan ❌
- Kamu harus pakai **Connection Pooling URL** dari dashboard Supabase

## 🚀 Cara Setup (3 Langkah Mudah)

### Langkah 1: Buka Dashboard Supabase

1. Buka: https://app.supabase.com
2. Login
3. Pilih project kamu: **aumrfaqjtaqmvmsuutoo**

### Langkah 2: Ambil Connection Pooling URL

1. Di sidebar kiri, klik: **Settings** (icon ⚙️)
2. Klik: **Database**
3. Scroll ke bawah sampai ketemu bagian: **"Connection Pooling"**
   (JANGAN yang "Connection String" biasa!)
4. Pilih mode: **Transaction** (port 6543) ← **Pakai ini!**
5. Copy connection string-nya, contoh:
   ```
   postgresql://postgres.xxx:[YOUR-PASSWORD]@aws-0-xxx.pooler.supabase.com:6543/postgres
   ```
6. **Ganti** `[YOUR-PASSWORD]` dengan: `Diona188`

### Langkah 3: Ambil API Keys

Masih di Settings:

1. Klik: **API** (di menu sebelah kiri)
2. Copy ini:
   - **Project URL**: Harusnya `https://aumrfaqjtaqmvmsuutoo.supabase.co` ✅
   - **anon public key**: String panjang yang mulai dari `eyJ...`
   - **service_role key**: String panjang lainnya (jangan dibagi-bagi!)

### Langkah 4: Jalankan Setup

**Cara Otomatis (Recommended):**

```bash
cd "C:\Users\LENOVO\Downloads\kerja\alone\HRedia - Copy - Copy\BE"
npm run setup-supabase
```

Script akan:
- Tanya credentials kamu
- Test koneksi
- Buat file `.env` otomatis

**ATAU Cara Manual:**

Edit file `.env` di folder `BE`:

```env
SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co
SUPABASE_ANON_KEY=paste_anon_key_kamu_di_sini
SUPABASE_SERVICE_ROLE_KEY=paste_service_role_key_kamu_di_sini
DATABASE_URL=paste_connection_pooling_url_kamu_di_sini
PORT=4000
JWT_SECRET=ganti-ini-di-production
```

### Langkah 5: Jalankan Migration

```bash
npm run migrate
```

Ini akan:
- ✅ Connect ke Supabase
- ✅ Buat semua table yang dibutuhkan
- ✅ Buat admin user default

### Langkah 6: Start Backend

```bash
npm start
```

Backend akan jalan di: http://localhost:4000

## 📊 Table-table yang Akan Dibuat

Setelah migration berhasil, table-table ini akan dibuat di Supabase:

- ✅ **users** - Data user dan authentication
- ✅ **attendances** - Record absensi
- ✅ **leave_requests** - Pengajuan cuti/izin
- ✅ **daily_reports** - Laporan harian
- ✅ **daily_report_edit_requests** - Request edit laporan
- ✅ **attendance_status_requests** - Request koreksi absensi
- ✅ **notifications** - Notifikasi sistem
- ✅ **settings** - Pengaturan aplikasi
- ✅ **payroll_settings** - Setting gaji per user
- ✅ **user_holiday_settings** - Setting hari libur per user
- ✅ **user_time_settings** - Setting jam kerja per user
- ✅ **device_scan_records** - Log dari device absensi

## 🛠️ Command-command yang Tersedia

```bash
# Setup dan Testing
npm run setup-supabase      # Setup credentials interaktif
npm run check-status        # Cek status setup kamu
npm run test-connection     # Test koneksi database
npm run test-api           # Test Supabase API

# Database
npm run migrate            # Jalankan migration (buat tables)
npm run create-admin       # Buat admin user

# Server
npm start                  # Start server production
npm run dev               # Start server development (auto-reload)
```

## ✅ Cara Cek Sudah Berhasil

Jalankan ini untuk ngecek status:

```bash
npm run check-status
```

Kalau sudah berhasil, kamu akan lihat:

```
✅ ALL GOOD! Your backend is ready!
🚀 You can now start your backend
```

## 🆘 Troubleshooting

### Masalah: "getaddrinfo ENOTFOUND"

**Solusi**: Pastikan kamu pakai **Connection Pooling** URL (yang ada `pooler.supabase.com`), BUKAN direct connection URL.

### Masalah: "Connection pooler not found"

**Solusi**: 
1. Cek apakah project Supabase kamu di-pause
2. Coba enable direct connections di Settings → Database
3. Tunggu 5-10 menit

### Masalah: "Unable to connect to database"

**Cek:**
1. ✅ Project tidak di-pause (cek di dashboard)
2. ✅ Password benar: `Diona188`
3. ✅ Connection string lengkap dan benar
4. ✅ SSL enabled (harusnya otomatis)

## 🎉 Setelah Semua Jalan

Backend kamu akan punya:
- ✅ REST API lengkap di `http://localhost:4000/api`
- ✅ Authentication dengan JWT
- ✅ Manajemen user
- ✅ Sistem absensi
- ✅ Manajemen cuti/izin
- ✅ Sistem laporan harian
- ✅ Kalkulasi payroll
- ✅ Upload file

**Default admin credentials:**
- Username: `admin`
- Password: `admin123`

## 📚 Dokumentasi Lainnya

- `QUICK_START.md` - Panduan cepat (bahasa Inggris)
- `README_SUPABASE_SETUP.md` - Panduan lengkap setup
- `SETUP_SUMMARY.md` - Ringkasan lengkap
- `SUPABASE_CONNECTION_GUIDE.md` - Troubleshooting koneksi

## 📞 Butuh Bantuan?

1. Jalankan: `npm run check-status` untuk lihat apa yang kurang
2. Baca: `QUICK_START.md` untuk panduan step-by-step
3. Pastikan project Supabase kamu aktif (tidak di-pause)
4. Gunakan Connection Pooling URL (bukan direct connection)

---

**Status Sekarang**: ⏳ Menunggu kamu ambil Connection Pooling URL dari dashboard Supabase

**Next Action**: Ikuti **Langkah 2** di atas! 🚀

---

## 🎯 Quick Commands untuk Mulai

```bash
# 1. Cek status
npm run check-status

# 2. Setup credentials (kalau belum)
npm run setup-supabase

# 3. Buat tables
npm run migrate

# 4. Start backend
npm start
```

Selamat coding! 🎉

