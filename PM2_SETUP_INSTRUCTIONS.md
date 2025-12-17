# Instruksi Setup PM2 untuk Backend Server

Script ini akan mengatur PM2 untuk menjalankan backend server di `http://192.168.1.44:4000` dan memastikan aplikasi tetap berjalan meskipun terminal ditutup.

## Persyaratan

- Ubuntu Linux
- Node.js terinstall (minimal v14)
- npm terinstall
- Akses sudo untuk install PM2 global

## Cara Menggunakan

### 1. Setup PM2 (Jalankan sekali saja)

```bash
# Berikan permission execute pada script
chmod +x setup-pm2.sh

# Jalankan script setup
./setup-pm2.sh
```

Script ini akan:
- ✅ Mengecek dan menginstall PM2 jika belum ada
- ✅ Menginstall dependencies jika belum ada
- ✅ Menjalankan aplikasi dengan PM2
- ✅ Setup auto-start setelah sistem reboot
- ✅ Menyimpan konfigurasi PM2

### 2. Mengelola Aplikasi dengan PM2

Setelah setup, gunakan script `pm2-manage.sh` untuk mengelola aplikasi:

```bash
# Berikan permission execute
chmod +x pm2-manage.sh

# Lihat status aplikasi
./pm2-manage.sh status

# Lihat log aplikasi (real-time)
./pm2-manage.sh logs

# Restart aplikasi
./pm2-manage.sh restart

# Stop aplikasi
./pm2-manage.sh stop

# Start aplikasi
./pm2-manage.sh start

# Monitor aplikasi (dengan grafik)
./pm2-manage.sh monit

# Hapus aplikasi dari PM2
./pm2-manage.sh delete
```

### 3. Perintah PM2 Langsung

Anda juga bisa menggunakan perintah PM2 langsung:

```bash
# Lihat status semua aplikasi
pm2 status

# Lihat log aplikasi
pm2 logs absensi-be

# Restart aplikasi
pm2 restart absensi-be

# Stop aplikasi
pm2 stop absensi-be

# Start aplikasi
pm2 start absensi-be

# Monitor aplikasi (real-time dengan grafik)
pm2 monit

# Hapus aplikasi dari PM2
pm2 delete absensi-be

# Simpan konfigurasi PM2 (setelah perubahan)
pm2 save
```

## Informasi Penting

- **Nama proses PM2**: `absensi-be`
- **Port**: `4000`
- **URL**: `http://192.168.1.44:4000`
- **Log error**: `./logs/pm2-error.log`
- **Log output**: `./logs/pm2-out.log`

## Troubleshooting

### Aplikasi tidak bisa diakses

1. Cek apakah aplikasi berjalan:
   ```bash
   pm2 status
   ```

2. Cek log untuk error:
   ```bash
   pm2 logs absensi-be
   ```

3. Pastikan port 4000 tidak digunakan aplikasi lain:
   ```bash
   sudo netstat -tulpn | grep 4000
   ```

### PM2 tidak auto-start setelah reboot

1. Setup ulang startup script:
   ```bash
   pm2 startup systemd -u $USER --hp $HOME
   pm2 save
   ```

2. Cek status startup:
   ```bash
   systemctl status pm2-$USER
   ```

### Aplikasi crash/restart terus menerus

1. Cek log error:
   ```bash
   pm2 logs absensi-be --err
   ```

2. Cek file `.env` apakah sudah dikonfigurasi dengan benar

3. Cek koneksi database dan konfigurasi lainnya

## Catatan

- Aplikasi akan otomatis restart jika crash (PM2 default behavior)
- Log akan otomatis di-rotate oleh PM2
- Untuk mengubah port, edit file `.env` dan set `PORT=4000`, lalu restart aplikasi


