#!/bin/bash

# Script untuk setup PM2 pada Ubuntu Linux
# Menjalankan backend di http://192.168.1.44:4000
# Backend akan tetap berjalan meskipun terminal ditutup

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}Setup PM2 untuk Backend Server${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

# Get current directory
PROJECT_DIR=$(pwd)
echo -e "${YELLOW}Project directory: ${PROJECT_DIR}${NC}"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js tidak ditemukan!${NC}"
    echo -e "${YELLOW}Silakan install Node.js terlebih dahulu:${NC}"
    echo "curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -"
    echo "sudo apt-get install -y nodejs"
    exit 1
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}✅ Node.js ditemukan: ${NODE_VERSION}${NC}"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm tidak ditemukan!${NC}"
    exit 1
fi

NPM_VERSION=$(npm -v)
echo -e "${GREEN}✅ npm ditemukan: ${NPM_VERSION}${NC}"

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo -e "${YELLOW}PM2 belum terinstall. Menginstall PM2...${NC}"
    sudo npm install -g pm2
    echo -e "${GREEN}✅ PM2 berhasil diinstall${NC}"
else
    PM2_VERSION=$(pm2 -v)
    echo -e "${GREEN}✅ PM2 sudah terinstall: v${PM2_VERSION}${NC}"
fi

# Check if package.json exists
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json tidak ditemukan!${NC}"
    echo -e "${YELLOW}Pastikan Anda menjalankan script ini di direktori project${NC}"
    exit 1
fi

# Check if server.js exists
if [ ! -f "server.js" ]; then
    echo -e "${RED}❌ server.js tidak ditemukan!${NC}"
    echo -e "${YELLOW}Pastikan file server.js ada di direktori project${NC}"
    exit 1
fi

# Create logs directory if it doesn't exist
if [ ! -d "logs" ]; then
    echo -e "${YELLOW}Membuat direktori logs...${NC}"
    mkdir -p logs
    echo -e "${GREEN}✅ Direktori logs berhasil dibuat${NC}"
else
    echo -e "${GREEN}✅ Direktori logs sudah ada${NC}"
fi

# Install dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}Menginstall dependencies...${NC}"
    npm install
    echo -e "${GREEN}✅ Dependencies berhasil diinstall${NC}"
else
    echo -e "${GREEN}✅ Dependencies sudah terinstall${NC}"
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  File .env tidak ditemukan${NC}"
    echo -e "${YELLOW}Pastikan file .env sudah dikonfigurasi dengan benar${NC}"
fi

# Stop existing PM2 process if running
echo -e "${YELLOW}Mengecek proses PM2 yang sedang berjalan...${NC}"
if pm2 list | grep -q "absensi-be"; then
    echo -e "${YELLOW}Menghentikan proses PM2 yang sudah ada...${NC}"
    pm2 stop absensi-be || true
    pm2 delete absensi-be || true
fi

# Set PORT environment variable
export PORT=4000

# Start application with PM2
echo -e "${YELLOW}Menjalankan aplikasi dengan PM2...${NC}"
pm2 start server.js \
    --name "absensi-be" \
    --interpreter node \
    --env PORT=4000 \
    --log-date-format "YYYY-MM-DD HH:mm:ss Z" \
    --merge-logs \
    --error ./logs/pm2-error.log \
    --output ./logs/pm2-out.log

# Wait a moment for the app to start
sleep 2

# Check if the app is running
if pm2 list | grep -q "absensi-be.*online"; then
    echo -e "${GREEN}✅ Aplikasi berhasil dijalankan dengan PM2${NC}"
else
    echo -e "${RED}❌ Gagal menjalankan aplikasi dengan PM2${NC}"
    echo -e "${YELLOW}Jalankan 'pm2 logs absensi-be' untuk melihat error${NC}"
    exit 1
fi

# Setup PM2 to start on system boot
echo -e "${YELLOW}Setup PM2 untuk auto-start setelah reboot...${NC}"
pm2 startup systemd -u $USER --hp $HOME

# Save PM2 process list
pm2 save

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✅ Setup PM2 Selesai!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${YELLOW}Informasi:${NC}"
echo -e "  • Aplikasi berjalan di: ${GREEN}http://192.168.1.44:4000${NC}"
echo -e "  • Nama proses PM2: ${GREEN}absensi-be${NC}"
echo -e "  • Log error: ${GREEN}./logs/pm2-error.log${NC}"
echo -e "  • Log output: ${GREEN}./logs/pm2-out.log${NC}"
echo ""
echo -e "${YELLOW}Perintah PM2 yang berguna:${NC}"
echo -e "  • ${GREEN}pm2 status${NC}          - Lihat status aplikasi"
echo -e "  • ${GREEN}pm2 logs absensi-be${NC}  - Lihat log aplikasi"
echo -e "  • ${GREEN}pm2 restart absensi-be${NC} - Restart aplikasi"
echo -e "  • ${GREEN}pm2 stop absensi-be${NC}  - Stop aplikasi"
echo -e "  • ${GREEN}pm2 delete absensi-be${NC} - Hapus dari PM2"
echo -e "  • ${GREEN}pm2 monit${NC}           - Monitor aplikasi (real-time)"
echo ""
echo -e "${GREEN}✅ Backend akan tetap berjalan meskipun terminal ditutup!${NC}"
echo -e "${GREEN}✅ Aplikasi akan otomatis start setelah sistem reboot!${NC}"
echo ""

