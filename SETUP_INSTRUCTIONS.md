# Setup Instruksi untuk Supabase

## Status Saat Ini
✅ File `.env` sudah dibuat dengan konfigurasi Supabase
✅ Koneksi REST API Supabase berhasil
❌ Koneksi langsung ke database PostgreSQL gagal (project mungkin paused atau perlu konfigurasi)

## Langkah Setup

### Opsi 1: Setup Manual (Direkomendasikan jika project paused)

#### 1. Aktifkan Project Supabase
1. Buka https://app.supabase.com
2. Login dan pilih project: **aumrfaqjtaqmvmsuutoo**
3. Jika project dalam status **PAUSED**, klik tombol **Resume** atau **Restore**
4. Tunggu hingga project aktif (biasanya 1-2 menit)

#### 2. Jalankan Database Migration
1. Di dashboard Supabase, klik **SQL Editor** di sidebar kiri
2. Klik **New Query**
3. Buka file `schema.sql` di folder BE
4. Copy seluruh isi file tersebut
5. Paste ke SQL Editor
6. Klik tombol **Run** (atau tekan Ctrl+Enter)
7. Tunggu hingga selesai - akan muncul pesan "Success"

#### 3. Buat Admin User
Setelah migration berhasil, kembali ke terminal dan jalankan:
```bash
npm run create-admin-supabase
```

#### 4. Jalankan Server
```bash
npm start
```

### Opsi 2: Setup Otomatis (Jika direct database access tersedia)

Jika setelah mengaktifkan project Supabase koneksi database berhasil:

```bash
npm run migrate
```

Ini akan otomatis:
- Membuat semua tabel
- Membuat admin user dengan credentials:
  - Username: `admin`
  - Password: `admin123`

## Troubleshooting

### Error: "getaddrinfo ENOTFOUND db.aumrfaqjtaqmvmsuutoo.supabase.co"
**Solusi**: Project Supabase kemungkinan dalam status paused. Ikuti Opsi 1 di atas.

### Error: "Tenant or user not found"
**Solusi**: 
1. Cek username database di Supabase Dashboard → Settings → Database
2. Update `DB_USER` di file `.env` sesuai dengan yang tertera

### Error: "Could not find the table 'public.users'"
**Solusi**: Tabel belum dibuat. Jalankan migration manual melalui SQL Editor (Opsi 1, Langkah 2)

### Error: "password authentication failed"
**Solusi**:
1. Reset database password di Supabase Dashboard → Settings → Database
2. Update `DB_PASS` di file `.env`

## Informasi Koneksi Saat Ini

File `.env` sudah dikonfigurasi dengan:
- **SUPABASE_URL**: https://aumrfaqjtaqmvmsuutoo.supabase.co
- **SUPABASE_KEY**: (API key sudah terset)
- **DB_HOST**: db.aumrfaqjtaqmvmsuutoo.supabase.co
- **DB_PASS**: Diona188

## Admin Credentials

Setelah setup selesai:
- **Username**: admin
- **Password**: admin123

⚠️ **PENTING**: Ganti password ini setelah login pertama kali!

## Testing

Untuk test koneksi:
```bash
npm run test-connection
```

## Need Help?

Jika masih ada masalah:
1. Pastikan project Supabase tidak paused
2. Cek apakah billing aktif (free tier harus verify email)
3. Cek firewall/antivirus tidak memblokir koneksi ke Supabase

