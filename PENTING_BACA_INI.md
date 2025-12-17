# ⚠️ PENTING - BACA INI DULU!

## 🔴 Masalah Saat Ini

Connection string yang kamu berikan:
```
psql -h db.aumrfaqjtaqmvmsuutoo.supabase.co -p 5432 -d postgres -U postgres
```

**TIDAK BISA DIAKSES** dari komputer kamu.

---

## ✅ Yang Harus Kamu Lakukan SEKARANG

### 1️⃣ Buka Supabase Dashboard

🌐 **https://app.supabase.com**

### 2️⃣ Cek Status Project

Lihat project **aumrfaqjtaqmvmsuutoo**:
- Apakah ada tulisan "**Paused**" atau "**Inactive**"?
- Kalau iya: Klik tombol **"Restore"** atau **"Resume"**

### 3️⃣ Masuk ke Database Settings

```
Sidebar → Settings (⚙️) → Database
```

### 4️⃣ Scroll ke Bawah, Cari Ini:

Cari bagian bernama: **"Connection Pooling"**

Kamu akan lihat connection string seperti ini:

```
postgresql://postgres.aumrfaqjtaqmvmsuutoo:[YOUR-PASSWORD]@
aws-0-[region].pooler.supabase.com:6543/postgres
```

**ATAU** kalau menggunakan format lain:

```
postgresql://postgres.[ref]:[YOUR-PASSWORD]@
aws-0-[region].pooler.supabase.com:6543/postgres
```

### 5️⃣ Copy Connection String

1. **Klik tombol Copy** di sebelah connection string
2. Paste di notepad
3. **Ganti `[YOUR-PASSWORD]` dengan: `Diona188`**

---

## 📋 CONTOH

Kalau yang kamu dapat dari dashboard:

```
postgresql://postgres.aumrfaqjtaqmvmsuutoo:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
```

Ganti jadi:

```
postgresql://postgres.aumrfaqjtaqmvmsuutoo:Diona188@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres
```

---

## 🚀 Setelah Dapat Connection String

Buka terminal/command prompt di folder `BE`, lalu:

### OPTION 1: Cara Otomatis (Recommended)

```bash
npm run setup-supabase
```

Nanti akan ditanya:
- **Project URL**: `https://aumrfaqjtaqmvmsuutoo.supabase.co`
- **Connection String**: Paste yang sudah kamu dapat tadi
- **Anon Key**: (dari Settings → API)
- **Service Key**: (dari Settings → API, optional)

### OPTION 2: Cara Manual

Edit file `.env` langsung:

```env
DATABASE_URL=paste_connection_string_kamu_di_sini
```

Lalu jalankan:

```bash
npm run migrate
npm start
```

---

## 📞 Kalau Masih Bingung

**Reply dengan:**

1. Screenshot halaman Settings → Database kamu
   
**ATAU**

2. Copy-paste SELURUH teks yang ada di bagian:
   - "Connection string" 
   - "Connection Pooling"

Nanti saya bantu ekstrak connection string yang benar!

---

## ❓ FAQ

**Q: Saya tidak lihat "Connection Pooling" di dashboard**

A: Scroll lebih ke bawah lagi. Biasanya ada di bagian bawah halaman Database settings.

**Q: Project saya di-pause, apa yang harus dilakukan?**

A: Klik tombol "Restore Project" atau "Resume Project", tunggu beberapa menit sampai active.

**Q: Saya sudah dapat connection string, apa next?**

A: Jalankan `npm run setup-supabase` dan paste connection string tersebut.

---

## 🎯 Quick Checklist

Centang kalau sudah:

- [ ] Buka https://app.supabase.com
- [ ] Project **ACTIVE** (tidak paused)
- [ ] Masuk ke Settings → Database
- [ ] Ketemu bagian "Connection Pooling"
- [ ] Copy connection string
- [ ] Ganti password dengan `Diona188`
- [ ] Siap untuk paste!

---

**Setelah itu, tinggal run:**

```bash
npm run setup-supabase
# atau edit .env manual, lalu:
npm run migrate
npm start
```

**DONE!** 🎉

