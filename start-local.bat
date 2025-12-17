@echo off
cls
echo.
echo ╔═══════════════════════════════════════════════════════════════╗
echo ║              Starting Backend Server - Port 4000               ║
echo ╚═══════════════════════════════════════════════════════════════╝
echo.

cd /d "%~dp0"

echo [1/3] Checking environment...
if not exist ".env" (
    echo.
    echo ⚠️  WARNING: .env file not found!
    echo Creating .env file from template...
    echo.
    
    echo # Backend Configuration > .env
    echo PORT=4000 >> .env
    echo. >> .env
    echo # Supabase Database >> .env
    echo DATABASE_URL=postgresql://postgres.aumrfaqjtaqmvmsuutoo:Diona188@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres >> .env
    echo. >> .env
    echo # Supabase API >> .env
    echo SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co >> .env
    echo SUPABASE_ANON_KEY=your_key_here >> .env
    echo. >> .env
    echo # JWT Secret >> .env
    echo JWT_SECRET=hredia-secret-key-2024 >> .env
    
    echo ✅ .env file created!
    echo.
)

echo [2/3] Checking dependencies...
if not exist "node_modules" (
    echo.
    echo 📦 Installing dependencies...
    call npm install
    echo.
) else (
    echo ✅ Dependencies already installed
    echo.
)

echo [3/3] Starting server...
echo.
echo ════════════════════════════════════════════════════════════════
echo  🚀 Backend Server Starting...
echo ════════════════════════════════════════════════════════════════
echo.
echo  📍 URL: http://localhost:4000
echo  📍 API: http://localhost:4000/api
echo.
echo  👤 Default Login:
echo     Username: admin
echo     Password: admin123
echo.
echo ════════════════════════════════════════════════════════════════
echo.
echo Press Ctrl+C to stop the server
echo.

call npm start

