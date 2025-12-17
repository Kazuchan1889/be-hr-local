# Cara Mendapatkan Connection String Supabase

Connection ke database Supabase gagal karena hostname tidak ditemukan. Ini berarti kita perlu mendapatkan connection string yang tepat dari Supabase Dashboard.

## Langkah-langkah:

### 1. Buka Supabase Dashboard
- Kunjungi: https://app.supabase.com
- Login ke akun Anda
- Pilih project: **aumrfaqjtaqmvmsuutoo**

### 2. Dapatkan Database Connection String
1. Klik **Settings** (ikon gear) di sidebar kiri
2. Pilih **Database**
3. Scroll ke bawah sampai bagian **Connection string**
4. Pilih tab **Connection string** atau **URI**
5. Anda akan melihat sesuatu seperti:
   ```
   postgresql://postgres.[PROJECT-REF]:[PASSWORD]@[HOST]:[PORT]/postgres
   ```

### 3. Copy Informasi Berikut:
Dari connection string di atas, ambil:
- **Host**: biasanya `aws-0-[region].pooler.supabase.com` atau `db.[project-ref].supabase.co`
- **Port**: biasanya `6543` (pooler) atau `5432` (direct)
- **User**: biasanya `postgres.[project-ref]` untuk pooler atau `postgres` untuk direct
- **Password**: password database Anda (Diona188)

### 4. Cek Apakah Project Aktif
- Di Supabase dashboard, pastikan project tidak dalam status **PAUSED**
- Jika paused, klik tombol **Resume** atau **Restore**

### 5. Whitelist IP (Opsional)
Beberapa Supabase project memerlukan IP whitelisting:
1. Di **Settings** → **Database**
2. Scroll ke **Connection pooling**
3. Cek apakah ada pengaturan IP whitelist
4. Jika ada, tambahkan IP Anda atau gunakan `0.0.0.0/0` untuk mengizinkan semua IP (tidak disarankan untuk production)

## Alternative: Direct Connection String

Jika Anda punya full connection string dari Supabase, coba jalankan script ini untuk test:

```bash
node diagnose-with-uri.js "your-connection-string-here"
```

## Troubleshooting

Jika masih error:
1. **ENOTFOUND**: Hostname tidak ditemukan → Project mungkin paused atau hostname salah
2. **ETIMEDOUT**: Connection timeout → Firewall atau IP tidak diizinkan
3. **Authentication failed**: Password salah
4. **SSL error**: Gunakan mode SSL yang tepat

## Next Steps

Setelah mendapatkan connection details yang benar:
1. Update file `.env` dengan informasi yang tepat
2. Jalankan: `node diagnose.js` untuk test connection
3. Jika berhasil, jalankan: `node setup-complete.js` untuk migration dan create admin

