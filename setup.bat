@echo off
echo ============================================
echo Setup Backend dengan Supabase
echo ============================================
echo.

echo Langkah 1: Setup konfigurasi Supabase
echo.
node setup-supabase.js

echo.
echo Langkah 2: Migrasi database
echo.
call npm run migrate

echo.
echo Langkah 3: Membuat admin account
echo.
call npm run create-admin

echo.
echo ============================================
echo Setup selesai!
echo ============================================
echo.
echo Backend siap digunakan. Jalankan dengan:
echo npm start
echo.
pause

