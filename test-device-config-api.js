const axios = require('axios');

const baseUrl = 'http://localhost:4000/api';

async function testDeviceConfigAPI() {
  console.log('\n🧪 Testing Device Config API...\n');
  console.log('='.repeat(60));

  // Test 1: Get Network Info (no auth required)
  console.log('\n1. Testing Network Info (Auto-detect IP)...');
  try {
    const response = await axios.get(`${baseUrl}/device-config/network-info`);
    
    if (response.data.success) {
      console.log('✅ Network info retrieved successfully!');
      console.log('\n📡 Local IP Addresses:');
      response.data.data.localIPs.forEach(ip => {
        console.log(`   - ${ip.name}: ${ip.address} (${ip.mac})`);
      });
      
      console.log('\n💡 Suggestions:');
      console.log(`   Middleware IP: ${response.data.data.suggestions.middlewareIP || 'N/A'}`);
      console.log(`   Callback URL: ${response.data.data.suggestions.callbackUrl}`);
    } else {
      console.log('❌ Failed to get network info');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Test 2: Login as admin to get token
  console.log('\n='.repeat(60));
  console.log('\n2. Logging in as admin...');
  let token;
  try {
    const loginResponse = await axios.post(`${baseUrl}/auth/login`, {
      username: 'admin',
      password: 'admin123'
    });
    
    if (loginResponse.data.success) {
      token = loginResponse.data.token;
      console.log('✅ Login successful! Token obtained.');
    } else {
      console.log('❌ Login failed');
      return;
    }
  } catch (error) {
    console.error('❌ Login error:', error.message);
    return;
  }

  // Test 3: Get all device configs
  console.log('\n='.repeat(60));
  console.log('\n3. Getting all device configs...');
  try {
    const response = await axios.get(`${baseUrl}/device-config`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.success) {
      console.log(`✅ Found ${response.data.count} device config(s)`);
      response.data.data.forEach(config => {
        console.log(`\n   📱 ${config.name}`);
        console.log(`      ID: ${config.id}`);
        console.log(`      Device Key: ${config.deviceKey}`);
        console.log(`      Middleware IP: ${config.middlewareIP}:${config.middlewarePort}`);
        console.log(`      Status: ${config.isActive ? '🟢 Active' : '⚫ Inactive'}`);
        if (config.isPrimary) console.log(`      ⭐ PRIMARY DEVICE`);
      });
    }
  } catch (error) {
    if (error.response?.status === 404) {
      console.log('📋 No device configs found yet (empty)');
    } else {
      console.error('❌ Error:', error.message);
    }
  }

  // Test 4: Create example device config
  console.log('\n='.repeat(60));
  console.log('\n4. Creating example device config...');
  try {
    // First get network info for suggested IP
    const networkResponse = await axios.get(`${baseUrl}/device-config/network-info`);
    const suggestedIP = networkResponse.data.data.localIPs[0]?.address || '192.168.1.100';
    
    const newConfig = {
      name: 'Example Device',
      deviceKey: 'EXAMPLE_KEY_' + Date.now(),
      secret: '123456',
      middlewareIP: suggestedIP,
      middlewarePort: 8190,
      isPrimary: true,
      location: 'Test Location',
      notes: 'Created by test script'
    };
    
    const response = await axios.post(`${baseUrl}/device-config`, newConfig, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      }
    });
    
    if (response.data.success) {
      console.log('✅ Device config created successfully!');
      console.log(`   ID: ${response.data.data.id}`);
      console.log(`   Name: ${response.data.data.name}`);
      console.log(`   Middleware IP: ${response.data.data.middlewareIP}`);
      console.log(`   Callback URL: ${response.data.data.callbackUrl}`);
    }
  } catch (error) {
    if (error.response?.data) {
      console.log('⚠️  ', error.response.data.message);
    } else {
      console.error('❌ Error:', error.message);
    }
  }

  // Test 5: Get primary device config
  console.log('\n='.repeat(60));
  console.log('\n5. Getting primary device config...');
  try {
    const response = await axios.get(`${baseUrl}/device-config/primary`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    if (response.data.success) {
      console.log('✅ Primary device found:');
      const config = response.data.data;
      console.log(`   Name: ${config.name}`);
      console.log(`   Device Key: ${config.deviceKey}`);
      console.log(`   Middleware: ${config.middlewareIP}:${config.middlewarePort}`);
      console.log(`   Callback: ${config.callbackUrl || 'Not set'}`);
    }
  } catch (error) {
    if (error.response?.status === 404) {
      console.log('📋 No primary device set yet');
    } else {
      console.error('❌ Error:', error.message);
    }
  }

  console.log('\n='.repeat(60));
  console.log('\n✅ Device Config API Test Complete!\n');
  console.log('📖 Read more: DEVICE_CONFIG_GUIDE.md\n');
}

testDeviceConfigAPI();

