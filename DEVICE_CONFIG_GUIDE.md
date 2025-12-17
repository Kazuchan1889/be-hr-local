# 📱 Device Configuration Guide - IP Dinamis untuk Biometric

## 🎯 Fitur Baru: Konfigurasi IP Dinamis

Backend sekarang **TIDAK hardcode IP** lagi! Kamu bisa:
- ✅ Simpan multiple device configurations
- ✅ Set IP middleware yang berbeda-beda
- ✅ Auto-detect IP local server kamu
- ✅ Ganti device tanpa perlu edit code
- ✅ Manage multiple devices (office 1, office 2, dll)

---

## 🚀 Quick Start

### 1. Auto-Detect IP Local Kamu

```bash
curl http://localhost:4000/api/device-config/network-info
```

Response:
```json
{
  "success": true,
  "data": {
    "localIPs": [
      {
        "name": "Wi-Fi",
        "address": "192.168.1.100",
        "netmask": "255.255.255.0",
        "mac": "AA:BB:CC:DD:EE:FF"
      }
    ],
    "serverInfo": {
      "localIPs": ["192.168.1.100"],
      "suggestedCallbackUrl": "http://192.168.1.100:4000/api/device/scan",
      "serverPort": 4000
    }
  }
}
```

### 2. Create Device Config

Login sebagai admin, lalu:

```bash
curl -X POST http://localhost:4000/api/device-config \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Main Office Device",
    "deviceKey": "30EC19CE8B9D2A49",
    "secret": "123456",
    "middlewareIP": "192.168.1.100",
    "middlewarePort": 8190,
    "deviceIP": "192.168.1.50",
    "devicePort": 10010,
    "isPrimary": true,
    "location": "Main Office",
    "notes": "Primary biometric device"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Device config created successfully",
  "data": {
    "id": 1,
    "name": "Main Office Device",
    "deviceKey": "30EC19CE8B9D2A49",
    "middlewareIP": "192.168.1.100",
    "isPrimary": true,
    "isActive": true
  }
}
```

---

## 📋 API Endpoints

### Get Network Info (No Auth Required)
```
GET /api/device-config/network-info
```
Returns local IP addresses dan suggested callback URL

### Get All Device Configs
```
GET /api/device-config
```
Returns semua device configurations

### Get Primary Device
```
GET /api/device-config/primary
```
Returns device yang di-set sebagai primary

### Get Specific Device
```
GET /api/device-config/:id
```

### Create Device Config
```
POST /api/device-config
Body:
{
  "name": "Device Name",
  "deviceKey": "xxx",
  "secret": "xxx",
  "middlewareIP": "192.168.x.x",
  "middlewarePort": 8190,
  "deviceIP": "192.168.x.x",    // optional
  "devicePort": 10010,           // optional
  "isPrimary": true/false,
  "location": "Office Name",     // optional
  "notes": "Notes"               // optional
}
```

### Update Device Config
```
PUT /api/device-config/:id
Body: (same as create, all fields optional)
```

### Set Device as Primary
```
PUT /api/device-config/:id/set-primary
```
Makes this device the primary one (auto-disables other primaries)

### Delete Device Config
```
DELETE /api/device-config/:id
```

---

## 💡 Cara Menggunakan

### Scenario 1: Single Office, Single Device

```javascript
// 1. Auto-detect IP kamu
const networkInfo = await fetch('/api/device-config/network-info');
const { localIPs } = await networkInfo.json();

// 2. Create device config
const response = await fetch('/api/device-config', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    name: 'Main Office',
    deviceKey: '30EC19CE8B9D2A49',
    secret: '123456',
    middlewareIP: localIPs[0].address, // Use auto-detected IP
    isPrimary: true
  })
});
```

### Scenario 2: Multiple Offices

```javascript
// Office 1
await fetch('/api/device-config', {
  method: 'POST',
  body: JSON.stringify({
    name: 'Office Jakarta',
    deviceKey: 'DEVICE_KEY_1',
    secret: 'SECRET_1',
    middlewareIP: '192.168.1.100',
    isPrimary: true,
    location: 'Jakarta HQ'
  })
});

// Office 2
await fetch('/api/device-config', {
  method: 'POST',
  body: JSON.stringify({
    name: 'Office Surabaya',
    deviceKey: 'DEVICE_KEY_2',
    secret: 'SECRET_2',
    middlewareIP: '192.168.2.100',
    isPrimary: false,
    location: 'Surabaya Branch'
  })
});
```

### Scenario 3: Ganti Device

```javascript
// Disable old device
await fetch('/api/device-config/1', {
  method: 'PUT',
  body: JSON.stringify({
    isActive: false
  })
});

// Create new device
await fetch('/api/device-config', {
  method: 'POST',
  body: JSON.stringify({
    name: 'New Device',
    deviceKey: 'NEW_DEVICE_KEY',
    secret: 'NEW_SECRET',
    middlewareIP: '192.168.1.200',
    isPrimary: true
  })
});
```

---

## 🔧 Integration dengan Existing Controllers

Backend controllers akan otomatis menggunakan device config dari database:

```javascript
// OLD WAY (Hardcoded) ❌
const middlewareIP = '192.168.31.231';
const deviceKey = '30EC19CE8B9D2A49';

// NEW WAY (Dynamic) ✅
const deviceConfigHelper = require('../helpers/deviceConfigHelper');
const config = await deviceConfigHelper.getPrimaryDeviceConfig();
// config now has: middlewareIP, deviceKey, secret, etc.
```

Device controllers (deviceController.js, palmController.js) sudah bisa pakai helper ini.

---

## 📱 Frontend Integration Example

### React Component

```jsx
import React, { useState, useEffect } from 'react';

function DeviceConfigManager() {
  const [configs, setConfigs] = useState([]);
  const [networkInfo, setNetworkInfo] = useState(null);

  useEffect(() => {
    // Get network info (no auth needed)
    fetch('/api/device-config/network-info')
      .then(res => res.json())
      .then(data => setNetworkInfo(data.data));

    // Get existing configs (auth needed)
    fetch('/api/device-config', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setConfigs(data.data));
  }, []);

  const handleCreateDevice = async (formData) => {
    const response = await fetch('/api/device-config', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(formData)
    });

    if (response.ok) {
      alert('Device created successfully!');
      // Refresh list
    }
  };

  return (
    <div>
      <h2>Device Configuration</h2>
      
      {/* Show detected IPs */}
      <div className="network-info">
        <h3>Detected Local IPs:</h3>
        {networkInfo?.localIPs.map(ip => (
          <div key={ip.address}>
            {ip.name}: {ip.address}
          </div>
        ))}
      </div>

      {/* Device list */}
      <div className="device-list">
        {configs.map(config => (
          <div key={config.id}>
            <h4>{config.name}</h4>
            <p>Middleware IP: {config.middlewareIP}</p>
            <p>Device Key: {config.deviceKey}</p>
            <p>Status: {config.isActive ? 'Active' : 'Inactive'}</p>
            {config.isPrimary && <span>⭐ PRIMARY</span>}
          </div>
        ))}
      </div>

      {/* Add device form */}
      {/* ... */}
    </div>
  );
}
```

---

## 🔄 Migration dari Hardcoded IP

### Before (Hardcoded):
```javascript
// test-device-log-connection.js
const middlewareUrl = 'http://192.168.31.231:8190/api/device/get?deviceKey=30EC19CE8B9D2A49&secret=123456';
```

### After (Dynamic):
```javascript
// Get from database
const config = await deviceConfigHelper.getPrimaryDeviceConfig();
const middlewareUrl = `http://${config.middlewareIP}:${config.middlewarePort}/api/device/get?deviceKey=${config.deviceKey}&secret=${config.secret}`;
```

---

## ✅ Benefits

### 1. No More Hardcoded IPs! 
```javascript
// ❌ Old way
const middlewareIP = '192.168.31.231';

// ✅ New way
const config = await getPrimaryDeviceConfig();
const middlewareIP = config.middlewareIP; // Auto dari database
```

### 2. Easy to Switch Devices
```bash
# Set device 2 sebagai primary
curl -X PUT http://localhost:4000/api/device-config/2/set-primary
```

### 3. Multiple Office Support
- Office Jakarta: Device 1 (192.168.1.x)
- Office Surabaya: Device 2 (192.168.2.x)
- Office Bali: Device 3 (192.168.3.x)

### 4. Auto-detect Local IP
Tidak perlu manual cari IP, system auto-detect!

---

## 🛠️ Setup Steps

### 1. Run Migration
```bash
npm run migrate
```
This creates `device_configs` table

### 2. Get Your Local IP
```bash
curl http://localhost:4000/api/device-config/network-info
```

### 3. Create First Device Config
Use the API or create via frontend interface

### 4. Set as Primary
```bash
curl -X PUT http://localhost:4000/api/device-config/1/set-primary
```

### 5. Test
```bash
# Should use config from database now
curl -X POST http://localhost:4000/api/device/info \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📊 Database Schema

```sql
CREATE TABLE device_configs (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  deviceKey VARCHAR(255) NOT NULL UNIQUE,
  secret VARCHAR(255) NOT NULL,
  middlewareIP VARCHAR(255) NOT NULL,
  middlewarePort INTEGER DEFAULT 8190,
  deviceIP VARCHAR(255),
  devicePort INTEGER DEFAULT 10010,
  callbackUrl VARCHAR(255),
  isActive BOOLEAN DEFAULT true,
  isPrimary BOOLEAN DEFAULT false,
  location VARCHAR(255),
  notes TEXT,
  lastSync TIMESTAMP,
  createdAt TIMESTAMP,
  updatedAt TIMESTAMP
);
```

---

## 🎯 Next Steps

1. ✅ Run migration: `npm run migrate`
2. ✅ Get network info: `/api/device-config/network-info`
3. ✅ Create device config via API
4. ✅ Set as primary
5. ✅ Test device operations

---

## 📞 Need Help?

Check:
- Network info endpoint untuk auto-detect IP
- Server logs untuk troubleshooting
- Database `device_configs` table untuk verify data

**No more hardcoded IPs!** 🎉

