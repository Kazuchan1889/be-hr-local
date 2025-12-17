# Setup Supabase Database

## Langkah-langkah:

### 1. Dapatkan Database Password dari Supabase
1. Buka dashboard Supabase: https://app.supabase.com
2. Pilih project Anda
3. Klik **Settings** → **Database**
4. Scroll ke bawah ke bagian **Connection string**
5. Pilih tab **URI** atau **Connection pooling**
6. Copy password database Anda (atau reset jika lupa)

### 2. Update File .env
Buka file `.env` dan update nilai berikut:

```
DB_PASS=your_actual_database_password
SUPABASE_KEY=your_actual_anon_key
```

### 3. Konfigurasi Database Supabase
Pastikan konfigurasi di `.env` sudah benar:

```
DB_HOST=db.aumrfaqjtaqmvmsuutoo.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres.aumrfaqjtaqmvmsuutoo
DB_PASS=your_actual_database_password
```

**Note:** 
- `DB_USER` untuk Supabase bisa `postgres` saja atau `postgres.PROJECT_REF`
- Jika error koneksi, coba ganti `DB_USER` menjadi `postgres` saja

### 4. Run Migration
Setelah update .env, jalankan:

```bash
npm run migrate
```

### 5. Database Connection String (Alternative)
Jika menggunakan connection pooling, Supabase menyediakan:
- Host: `db.aumrfaqjtaqmvmsuutoo.supabase.co` (Direct connection)
- Host: `aws-0-ap-southeast-1.pooler.supabase.com` (Connection pooler)
- Port: `5432` (Direct) atau `6543` (Pooler)

Untuk production, disarankan menggunakan connection pooler.

