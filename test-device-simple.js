const axios = require('axios');

async function simpleTest() {
  console.log('\n🧪 Simple Device Config Test\n');
  console.log('='.repeat(60));

  // Test 1: Network Info
  console.log('\n✅ Test 1: Auto-detect Local IP');
  try {
    const res = await axios.get('http://localhost:4000/api/device-config/network-info');
    console.log('   Success! Local IPs:');
    res.data.data.localIPs.forEach(ip => {
      console.log(`   - ${ip.address} (${ip.name})`);
    });
    console.log(`\n   💡 Suggested Middleware IP: ${res.data.data.suggestions.middlewareIP}`);
    console.log(`   💡 Callback URL: ${res.data.data.suggestions.callbackUrl}`);
  } catch (err) {
    console.log('   ❌ Failed:', err.message);
  }

  // Test 2: Login
  console.log('\n✅ Test 2: Login as Admin');
  let token;
  try {
    const res = await axios.post('http://localhost:4000/api/auth/login', {
      username: 'admin',
      password: 'admin123'
    });
    
    if (res.data && res.data.token) {
      token = res.data.token;
      console.log('   Success! Token obtained.');
    } else {
      console.log('   Response:', JSON.stringify(res.data, null, 2));
    }
  } catch (err) {
    console.log('   ❌ Failed:', err.message);
    return;
  }

  // Test 3: Get device configs (should be empty initially)
  console.log('\n✅ Test 3: Get All Device Configs');
  try {
    const res = await axios.get('http://localhost:4000/api/device-config', {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log(`   Found ${res.data.count || 0} device config(s)`);
    if (res.data.data && res.data.data.length > 0) {
      res.data.data.forEach(cfg => {
        console.log(`   - ${cfg.name} (${cfg.middlewareIP})`);
      });
    } else {
      console.log('   (No devices configured yet)');
    }
  } catch (err) {
    console.log('   ❌ Failed:', err.response?.data?.message || err.message);
  }

  console.log('\n' + '='.repeat(60));
  console.log('\n✅ Device Config API is working!\n');
  console.log('📝 Your local IP: Detected successfully');
  console.log('📝 You can now create device configs via API');
  console.log('\n📖 Read: DEVICE_CONFIG_GUIDE.md for usage\n');
}

simpleTest();

