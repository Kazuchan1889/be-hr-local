# Cara Setup Koneksi Supabase

## Langkah 1: Dapatkan Connection String yang Benar

1. Buka dashboard Supabase Anda: https://supabase.com/dashboard
2. Pilih project Anda (aumrfaqjtaqmvmsuutoo)
3. Klik **Settings** (icon gear/pengaturan) di sidebar kiri
4. Klik **Database** di menu Settings
5. Scroll ke bagian **Connection string**
6. Pilih tab **URI** atau **Connection pooling** 
7. Copy connection string yang formatnya seperti ini:
   ```
   postgresql://postgres.xxxxxx:[YOUR-PASSWORD]@aws-0-xx-xxx-xxx.pooler.supabase.com:6543/postgres
   ```

## Langkah 2: Parse Connection String

Dari connection string yang Anda dapat, extract informasi berikut:

**Contoh:**
```
postgresql://postgres.xxxxxx:[YOUR-PASSWORD]@aws-0-xx-xxx-xxx.pooler.supabase.com:6543/postgres
```

Menjadi:
- **DB_HOST**: `aws-0-xx-xxx-xxx.pooler.supabase.com` (bagian setelah @ dan sebelum :)
- **DB_PORT**: `6543` atau `5432`
- **DB_USER**: `postgres.xxxxxx` (bagian setelah postgresql:// dan sebelum :)
- **DB_NAME**: `postgres`
- **DB_PASS**: Password Anda (tanpa bracket [])

## Langkah 3: Update File .env

Jalankan command berikut di terminal, ganti dengan nilai yang benar:

```bash
cd BE
node update-env.js
```

Atau edit manual file `BE/.env`:

```env
DB_HOST=aws-0-xx-xxx-xxx.pooler.supabase.com
DB_PORT=6543
DB_NAME=postgres
DB_USER=postgres.xxxxx
DB_PASS=your_actual_password

SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here

PORT=4000
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

## Langkah 4: Dapatkan Supabase API Keys

1. Di dashboard Supabase, klik **Settings** > **API**
2. Copy **Project URL** (sudah benar: https://aumrfaqjtaqmvmsuutoo.supabase.co)
3. Copy **anon public** key - paste ke `SUPABASE_ANON_KEY`

## Langkah 5: Test Koneksi

```bash
cd BE
node test-supabase-connection.js
```

## Langkah 6: Jalankan Migration

Setelah koneksi berhasil:

```bash
npm run migrate
```

## Tips Troubleshooting

### Error: ENOTFOUND
- Project mungkin di-pause (free tier)
- Hostname salah
- Tidak ada koneksi internet

### Connection Pooler vs Direct Connection
- **Connection Pooler** (Port 6543): Untuk production, lebih stabil
- **Direct Connection** (Port 5432): Untuk development

Supabase merekomendasikan menggunakan **Connection Pooler** untuk aplikasi serverless.

## Alternatif: Gunakan Supabase Client JS

Jika koneksi PostgreSQL bermasalah, Anda bisa menggunakan Supabase JS Client:

```javascript
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  'https://aumrfaqjtaqmvmsuutoo.supabase.co',
  'your_anon_key'
);

// Query data
const { data, error } = await supabase
  .from('users')
  .select('*');
```

Tapi untuk migration dengan Sequelize, kita tetap perlu PostgreSQL connection string yang benar.

