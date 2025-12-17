# 🎯 Cara Dapatkan Connection URL yang Benar dari Supabase

## ⚠️ Masalah Saat Ini

Host `db.aumrfaqjtaqmvmsuutoo.supabase.co` **tidak bisa diakses** dari komputer kamu.

## 🔍 Kemungkinan Penyebab:

1. ❌ Project Supabase sedang **di-pause**
2. ❌ Direct database connection **belum di-enable**  
3. ❌ Perlu pakai **Connection Pooling URL** yang berbeda

---

## 📋 LANGKAH-LANGKAH DETAIL

### STEP 1: Cek Status Project

1. Buka browser, pergi ke: **https://app.supabase.com**
2. Login dengan akun kamu
3. Lihat list project kamu

**CEK:** Apakah project **aumrfaqjtaqmvmsuutoo** ada tulisan:
- ❌ **"Paused"** atau **"Inactive"** → Klik "Restore" atau "Resume"
- ✅ **"Active"** → Lanjut ke Step 2

### STEP 2: Masuk ke Project Settings

1. Klik project: **aumrfaqjtaqmvmsuutoo**
2. Di sidebar kiri, klik icon **Settings** (⚙️)
3. Klik menu **Database**

### STEP 3: Cari Connection String

Di halaman Database Settings, scroll ke bawah sampai ketemu bagian-bagian ini:

#### A. CARI "Connection String" (Direct Connection)

Lihat apakah ada bagian **"Connection string"** yang menunjukkan:

```
URI:
postgresql://postgres:[YOUR-PASSWORD]@db.xxx.supabase.co:5432/postgres
```

**Screenshot di dashboard kamu:**
- Kalau ada dan bisa di-copy, berarti direct connection **tersedia**
- Kalau bagian ini disabled atau tidak ada, berarti harus pakai pooling

#### B. CARI "Connection Pooling" (Recommended)

Scroll terus ke bawah, cari bagian bernama **"Connection Pooling"**

Harusnya terlihat seperti ini:

```
┌─────────────────────────────────────────────────────┐
│ Connection Pooling                                   │
├─────────────────────────────────────────────────────┤
│                                                      │
│ Mode: ● Transaction   ○ Session                     │
│                                                      │
│ Connection string:                                   │
│ postgresql://postgres.xxx:[YOUR-PASSWORD]@          │
│ aws-0-[region].pooler.supabase.com:6543/postgres   │
│                                                      │
│ [Copy button]                                        │
└─────────────────────────────────────────────────────┘
```

**Ini yang kita butuhkan!** ✅

### STEP 4: Copy Connection String

Pilih salah satu (prioritas dari atas):

1. **Connection Pooling (Transaction Mode)** - Port 6543 ✅ **PAKAI INI**
   ```
   postgresql://postgres.xxx:[YOUR-PASSWORD]@aws-0-xxx.pooler.supabase.com:6543/postgres
   ```

2. **Connection Pooling (Session Mode)** - Port 5432
   ```
   postgresql://postgres.xxx:[YOUR-PASSWORD]@aws-0-xxx.pooler.supabase.com:5432/postgres
   ```

3. **Direct Connection** - Port 5432 (kalau tersedia)
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxx.supabase.co:5432/postgres
   ```

### STEP 5: Ganti Password

Apapun connection string yang kamu dapat, **ganti** `[YOUR-PASSWORD]` dengan password kamu.

Password dari yang kamu kasih tadi: **Diona188**

Contoh hasil akhir:
```
postgresql://postgres.aumrfaqjtaqmvmsuutoo:Diona188@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
```

---

## 📸 Screenshot Guide

Kalau bingung, cari bagian yang terlihat seperti ini di dashboard:

```
Settings → Database

┌─────────────────────────────────────────┐
│  Connection string                       │
│  ──────────────────                     │
│  Use this to connect from your app      │
│                                          │
│  URI:                                    │
│  postgresql://...                        │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Connection Pooling                      │
│  ──────────────────                     │
│  Optimized for serverless platforms     │
│                                          │
│  Mode: Transaction | Session             │
│                                          │
│  Connection string:                      │
│  postgresql://...                        │
└─────────────────────────────────────────┘
```

---

## ✅ Setelah Dapat Connection String

### Cara 1: Otomatis (Recommended)

Jalankan command ini dan paste connection string yang sudah kamu dapat:

```bash
npm run setup-supabase
```

### Cara 2: Manual

Edit file `.env` di folder `BE`:

```env
DATABASE_URL=postgresql://postgres.xxx:Diona188@aws-0-xxx.pooler.supabase.com:6543/postgres
```

Ganti dengan connection string yang kamu dapat dari dashboard.

---

## 🚨 Kalau Tetap Tidak Ada Connection String

Kalau di dashboard sama sekali tidak ada bagian **Connection String** atau **Connection Pooling**:

### Kemungkinan 1: Project Belum Selesai Provisioning

1. Tunggu 5-10 menit
2. Refresh halaman
3. Cek lagi

### Kemungkinan 2: Project Paused

1. Di dashboard, cari tombol **"Resume Project"** atau **"Restore Project"**
2. Klik dan tunggu beberapa menit
3. Coba lagi

### Kemungkinan 3: Free Tier Limitations

1. Cek apakah project kamu free tier
2. Mungkin ada limit atau restriction
3. Coba buat project baru

---

## 📞 Alternative: Screenshot Dashboard

Kalau masih bingung, kamu bisa:

1. Screenshot halaman **Settings → Database** kamu
2. Share screenshot tersebut
3. Atau copy-paste semua teks yang ada di bagian "Connection String" dan "Connection Pooling"

---

## 🎯 Checklist

- [ ] Sudah login ke https://app.supabase.com
- [ ] Project aumrfaqjtaqmvmsuutoo **Active** (tidak paused)
- [ ] Sudah masuk ke Settings → Database
- [ ] Sudah ketemu bagian "Connection Pooling"
- [ ] Sudah copy connection string
- [ ] Sudah ganti `[YOUR-PASSWORD]` dengan `Diona188`
- [ ] Ready untuk paste ke setup script!

---

**Next:** Setelah dapat connection string yang benar, jalankan:

```bash
npm run setup-supabase
```

Atau update manual file `.env` lalu run:

```bash
npm run migrate
```

