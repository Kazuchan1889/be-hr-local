#!/bin/bash

# Script untuk mengelola PM2 backend server
# Usage: ./pm2-manage.sh [start|stop|restart|status|logs|monit]

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

APP_NAME="absensi-be"

# Check if PM2 is installed
if ! command -v pm2 &> /dev/null; then
    echo -e "${RED}❌ PM2 tidak ditemukan!${NC}"
    echo -e "${YELLOW}Jalankan: ./setup-pm2.sh terlebih dahulu${NC}"
    exit 1
fi

# Function to show status
show_status() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}Status PM2 Backend Server${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo ""
    pm2 status
    echo ""
    pm2 info $APP_NAME
}

# Function to show logs
show_logs() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}Logs PM2 Backend Server${NC}"
    echo -e "${BLUE}========================================${NC}"
    echo -e "${YELLOW}Tekan Ctrl+C untuk keluar${NC}"
    echo ""
    pm2 logs $APP_NAME --lines 50
}

# Function to start
start_app() {
    if pm2 list | grep -q "$APP_NAME.*online"; then
        echo -e "${YELLOW}⚠️  Aplikasi sudah berjalan${NC}"
        pm2 status
    else
        echo -e "${YELLOW}Menjalankan aplikasi...${NC}"
        export PORT=4000
        pm2 start server.js \
            --name "$APP_NAME" \
            --interpreter node \
            --env PORT=4000 \
            --log-date-format "YYYY-MM-DD HH:mm:ss Z" \
            --merge-logs \
            --error ./logs/pm2-error.log \
            --output ./logs/pm2-out.log
        pm2 save
        echo -e "${GREEN}✅ Aplikasi berhasil dijalankan${NC}"
        pm2 status
    fi
}

# Function to stop
stop_app() {
    if pm2 list | grep -q "$APP_NAME"; then
        echo -e "${YELLOW}Menghentikan aplikasi...${NC}"
        pm2 stop $APP_NAME
        pm2 save
        echo -e "${GREEN}✅ Aplikasi berhasil dihentikan${NC}"
        pm2 status
    else
        echo -e "${YELLOW}⚠️  Aplikasi tidak berjalan${NC}"
    fi
}

# Function to restart
restart_app() {
    if pm2 list | grep -q "$APP_NAME"; then
        echo -e "${YELLOW}Merestart aplikasi...${NC}"
        pm2 restart $APP_NAME
        pm2 save
        echo -e "${GREEN}✅ Aplikasi berhasil direstart${NC}"
        pm2 status
    else
        echo -e "${YELLOW}Aplikasi tidak berjalan, menjalankan...${NC}"
        start_app
    fi
}

# Function to delete
delete_app() {
    if pm2 list | grep -q "$APP_NAME"; then
        echo -e "${YELLOW}Menghapus aplikasi dari PM2...${NC}"
        pm2 delete $APP_NAME
        pm2 save
        echo -e "${GREEN}✅ Aplikasi berhasil dihapus dari PM2${NC}"
    else
        echo -e "${YELLOW}⚠️  Aplikasi tidak ditemukan di PM2${NC}"
    fi
}

# Main command handler
case "$1" in
    start)
        start_app
        ;;
    stop)
        stop_app
        ;;
    restart)
        restart_app
        ;;
    status)
        show_status
        ;;
    logs)
        show_logs
        ;;
    monit)
        echo -e "${BLUE}========================================${NC}"
        echo -e "${BLUE}PM2 Monitor (Real-time)${NC}"
        echo -e "${BLUE}========================================${NC}"
        echo -e "${YELLOW}Tekan Ctrl+C untuk keluar${NC}"
        echo ""
        pm2 monit
        ;;
    delete)
        delete_app
        ;;
    *)
        echo -e "${YELLOW}Usage: $0 {start|stop|restart|status|logs|monit|delete}${NC}"
        echo ""
        echo -e "${BLUE}Perintah yang tersedia:${NC}"
        echo -e "  ${GREEN}start${NC}   - Jalankan aplikasi"
        echo -e "  ${GREEN}stop${NC}    - Hentikan aplikasi"
        echo -e "  ${GREEN}restart${NC} - Restart aplikasi"
        echo -e "  ${GREEN}status${NC}  - Lihat status aplikasi"
        echo -e "  ${GREEN}logs${NC}    - Lihat log aplikasi (real-time)"
        echo -e "  ${GREEN}monit${NC}   - Monitor aplikasi (real-time dengan grafik)"
        echo -e "  ${GREEN}delete${NC}  - Hapus aplikasi dari PM2"
        exit 1
        ;;
esac


