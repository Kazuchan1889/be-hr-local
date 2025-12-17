#!/bin/bash

clear
echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║              Starting Backend Server - Port 4000               ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Get script directory
DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$DIR"

echo "[1/3] Checking environment..."
if [ ! -f ".env" ]; then
    echo ""
    echo "⚠️  WARNING: .env file not found!"
    echo "Creating .env file from template..."
    echo ""
    
    cat > .env << EOF
# Backend Configuration
PORT=4000

# Supabase Database
DATABASE_URL=postgresql://postgres.aumrfaqjtaqmvmsuutoo:Diona188@aws-1-ap-southeast-1.pooler.supabase.com:6543/postgres

# Supabase API
SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co
SUPABASE_ANON_KEY=your_key_here

# JWT Secret
JWT_SECRET=hredia-secret-key-2024
EOF
    
    echo "✅ .env file created!"
    echo ""
fi

echo "[2/3] Checking dependencies..."
if [ ! -d "node_modules" ]; then
    echo ""
    echo "📦 Installing dependencies..."
    npm install
    echo ""
else
    echo "✅ Dependencies already installed"
    echo ""
fi

echo "[3/3] Starting server..."
echo ""
echo "════════════════════════════════════════════════════════════════"
echo " 🚀 Backend Server Starting..."
echo "════════════════════════════════════════════════════════════════"
echo ""
echo " 📍 URL: http://localhost:4000"
echo " 📍 API: http://localhost:4000/api"
echo ""
echo " 👤 Default Login:"
echo "    Username: admin"
echo "    Password: admin123"
echo ""
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

npm start

