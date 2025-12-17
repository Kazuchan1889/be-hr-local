# ✅ Konfigurasi Supabase Selesai!

## Yang Sudah Dikerjakan:

✅ File `.env` sudah dibuat dengan kredensial Supabase Anda
✅ Koneksi REST API Supabase berhasil terverifikasi  
✅ File SQL schema (`schema.sql`) sudah disiapkan
✅ Script setup otomatis sudah siap

## Langkah Selanjutnya (PENTING!):

### 1. Buka Supabase Dashboard dan Jalankan Migration

Karena direct database connection tidak tersedia (kemungkinan project paused), Anda perlu menjalankan SQL migration manual:

1. **Buka**: https://app.supabase.com
2. **Login** dan pilih project: **aumrfaqjtaqmvmsuutoo**
3. **Cek status project**: Jika ada status **PAUSED**, klik tombol **RESUME** dan tunggu ~1-2 menit
4. **Klik "SQL Editor"** di sidebar kiri
5. **Klik "New Query"**
6. **Buka file**: `BE/schema.sql` (di folder project ini)
7. **Copy SEMUA isi** file schema.sql
8. **Paste** ke SQL Editor di Supabase
9. **Klik "Run"** (atau tekan Ctrl+Enter)
10. **Tunggu** pesan "Success. No rows returned"

### 2. Jalankan Setup untuk Membuat Admin User

Setelah migration berhasil, kembali ke terminal dan jalankan:

```bash
cd BE
npm run setup-all
```

Script ini akan:
- ✅ Verifikasi koneksi ke Supabase
- ✅ Cek apakah tabel sudah dibuat
- ✅ Membuat user admin dengan credentials:
  - **Username**: `admin`
  - **Password**: `admin123`

### 3. Jalankan Server

```bash
npm start
```

Atau untuk development mode:

```bash
npm run dev
```

Server akan berjalan di: http://localhost:4000

## Troubleshooting

### Jika masih error "getaddrinfo ENOTFOUND"
- Project Supabase masih paused, ikuti langkah 1 di atas untuk resume

### Jika error "password authentication failed"
- Password database salah, cek di Supabase Dashboard → Settings → Database

### Jika error "table not found" setelah run SQL
- Pastikan SQL berhasil dijalankan tanpa error
- Cek di Supabase Dashboard → Table Editor, seharusnya ada tabel: users, attendances, dll

## File Penting

- `.env` - Konfigurasi database (sudah dibuat ✅)
- `schema.sql` - SQL untuk membuat semua tabel  
- `setup-all.js` - Script setup otomatis
- `SETUP_INSTRUCTIONS.md` - Dokumentasi lengkap

## Admin Credentials

Setelah setup selesai:
- **Username**: admin
- **Password**: admin123

⚠️ **PENTING**: Ganti password ini setelah login pertama kali!

## Bantuan

Jika butuh bantuan, jalankan:

```bash
npm run test-connection  # Test koneksi ke Supabase
npm run setup-all        # Setup ulang dan cek status
```

---

📝 **Note**: Project ini sudah dikonfigurasi untuk menggunakan Supabase Database. 
Tidak perlu PostgreSQL local lagi!

