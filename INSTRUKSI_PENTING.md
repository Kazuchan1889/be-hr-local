# 🚨 INSTRUKSI PENTING - Setup Supabase Backend

## Masalah yang Ditemukan

Hostname database Supabase **`db.aumrfaqjtaqmvmsuutoo.supabase.co`** tidak dapat diakses.

Kemungkinan penyebab:
1. **Project Supabase sedang di-PAUSE** (free tier otomatis pause setelah tidak aktif)
2. **Connection string yang diberikan sudah tidak valid**
3. **Project reference salah**

## ✅ SOLUSI - Ikuti Langkah Ini:

### Langkah 1: Pastikan Project Aktif

1. Buka **https://supabase.com/dashboard**
2. Login ke akun Anda
3. Cek apakah project **aumrfaqjtaqmvmsuutoo** aktif
4. Jika di-pause, klik tombol **"Restore"** atau **"Resume"**

### Langkah 2: Dapatkan Connection String yang Benar

1. Di dashboard, pilih project Anda
2. Klik **Settings** (icon ⚙️) di sidebar kiri
3. Klik **Database**
4. Scroll ke bagian **"Connection string"**
5. **PILIH TAB "URI"** (bukan "Session mode" atau yang lain)
6. Copy connection string yang terlihat seperti ini:

```
postgresql://postgres.xxxxx:[YOUR-PASSWORD]@aws-0-xx-xxx-xxx.pooler.supabase.com:6543/postgres
```

**PENTING:** Ganti `[YOUR-PASSWORD]` dengan password database Anda yang sebenarnya!

### Langkah 3: Test Connection String

Jalankan di terminal:

```bash
cd BE
node test-connection-string.js "postgresql://postgres.xxxxx:PASSWORD@aws-0-xx-xxx.pooler.supabase.com:6543/postgres"
```

Ganti dengan connection string Anda yang sebenarnya (dengan password yang benar).

### Langkah 4: Update .env

Jika test berhasil, update file `.env` dengan informasi yang benar:

**CARA 1 - Manual:**
Edit file `BE/.env` dan ganti dengan nilai yang benar:

```env
DB_HOST=aws-0-xx-xxx-xxx.pooler.supabase.com
DB_PORT=6543
DB_NAME=postgres
DB_USER=postgres.xxxxx
DB_PASS=your_actual_password

SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here

PORT=4000
JWT_SECRET=hredia_jwt_secret_2024
NODE_ENV=development
```

**CARA 2 - Interaktif:**
```bash
cd BE
node update-env.js
```

### Langkah 5: Dapatkan Supabase API Key (Opsional tapi Disarankan)

Untuk menggunakan Supabase JS Client:

1. Di Supabase dashboard, klik **Settings** > **API**
2. Copy **"anon public"** key
3. Paste ke `SUPABASE_ANON_KEY` di file `.env`

### Langkah 6: Test Koneksi

```bash
cd BE
node test-supabase-connection.js
```

Harus muncul: ✅ PostgreSQL connection successful!

### Langkah 7: Jalankan Migration

```bash
cd BE
npm run migrate
```

Ini akan membuat semua tabel yang dibutuhkan:
- users
- attendances
- leave_requests
- daily_reports
- settings
- notifications
- attendance_status_requests
- daily_report_edit_requests
- payroll_settings
- user_holiday_settings
- user_time_settings
- device_scan_records

### Langkah 8: Verifikasi

Cek di Supabase Dashboard:
1. Klik **Table Editor** di sidebar
2. Pastikan semua tabel sudah muncul
3. Seharusnya ada default admin user:
   - Username: `admin`
   - Password: `admin123`

### Langkah 9: Start Server

```bash
cd BE
npm start
```

Server akan jalan di **http://localhost:4000**

## 🔍 Troubleshooting

### Error: "ENOTFOUND" atau "DNS failed"
- Project di-pause, restore dulu
- Hostname salah, dapatkan connection string baru dari dashboard

### Error: "Tenant or user not found"
- Password salah (pastikan tidak ada bracket [] di password)
- Project reference salah
- Username format salah (should be `postgres.xxxxx` untuk pooler)

### Error: "password authentication failed"
- Password salah
- Jika password punya karakter khusus, perlu di-encode

### Error: "Connection timeout"
- Internet bermasalah
- Project sedang starting up (tunggu 1-2 menit)

## 📞 Bantuan Lebih Lanjut

Jika masih error, berikan informasi berikut:
1. Screenshot dari Supabase Dashboard > Settings > Database > Connection string
2. Error message lengkap
3. Apakah project status "Active" atau "Paused"

## ⚙️ Files Helper yang Tersedia

- `test-connection-string.js` - Test connection string dari Supabase
- `test-supabase-connection.js` - Test koneksi dengan .env
- `find-supabase-host.js` - Auto-detect hostname yang benar
- `update-env.js` - Update .env interaktif
- `create-env.js` - Buat .env baru
- `CARA_SETUP_SUPABASE.md` - Panduan lengkap

## 🎯 Yang Sudah Disiapkan

✅ Package `@supabase/supabase-js` sudah terinstall
✅ Migration script sudah siap (`migrate.js`)
✅ Database config sudah support SSL untuk Supabase
✅ All models sudah didefinisikan
✅ Helper scripts untuk troubleshooting sudah tersedia

**Tinggal:** Dapatkan connection string yang BENAR dari Supabase Dashboard Anda!

