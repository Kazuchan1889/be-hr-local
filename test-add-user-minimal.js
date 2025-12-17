/**
 * Test Script: Add User Minimal
 * 
 * Test adding user dengan payload MINIMAL (hanya personSn + name)
 * untuk isolate "Request parameter error" issue
 */

const axios = require('axios');

const config = {
  middlewareIP: '192.168.31.231',
  deviceKey: '30EC19CE8B9D2A49',
  secret: '123456'
};

async function testAddUserMinimal() {
  console.log('='.repeat(80));
  console.log('🧪 TEST: Add User Minimal (personSn + name only)');
  console.log('='.repeat(80));
  console.log('');
  
  // Test payload - MINIMAL
  // NOTE: Middleware expects "sn" not "personSn" based on error message
  const testUser = {
    sn: `TEST${Date.now()}`.substring(0, 10), // Max 10 chars - use "sn" not "personSn"
    name: 'Test User Minimal'
  };
  
  console.log('📤 Test User:', testUser);
  console.log('');
  
  try {
    // Step 1: Test via backend endpoint
    console.log('📌 Step 1: Testing via backend /api/device/person/merge');
    console.log('   URL: http://localhost:4000/api/device/person/merge');
    console.log('');
    
    // You need to get admin token first - for now use placeholder
    // In real test, get token via login
    console.log('⚠️  NOTE: You need valid admin token!');
    console.log('   Login as admin first, then copy token from browser localStorage');
    console.log('');
    console.log('   Or test directly to middleware (Step 2)');
    console.log('');
    
    // Step 2: Test directly to middleware
    console.log('📌 Step 2: Testing directly to middleware (bypass backend)');
    console.log(`   URL: http://${config.middlewareIP}:8190/api/person/merge`);
    console.log('');
    
    // Try FORM-URLENCODED format (as per most middleware endpoints)
    const querystring = require('querystring');
    
    const formData = {
      deviceKey: config.deviceKey,
      secret: config.secret,
      personList: JSON.stringify([testUser]) // personList as JSON string
    };
    
    const formBody = querystring.stringify(formData);
    
    console.log('📤 Sending to middleware (FORM-URLENCODED):', {
      deviceKey: config.deviceKey,
      secret: '***',
      personList: JSON.stringify([testUser])
    });
    console.log('');
    console.log('📤 Form body preview:', formBody.substring(0, 200) + '...');
    console.log('');
    
    const response = await axios.post(
      `http://${config.middlewareIP}:8190/api/person/merge`,
      formBody,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: 30000
      }
    );
    
    console.log('📥 Middleware response:', {
      status: response.status,
      statusText: response.statusText,
      code: response.data?.code,
      success: response.data?.success,
      msg: response.data?.msg,
      data: response.data?.data
    });
    console.log('');
    
    if (response.data?.code === '000' || response.data?.code === '0') {
      console.log('✅ SUCCESS! User added successfully!');
      console.log('');
      console.log('📊 Result:');
      console.log(`   Code: ${response.data.code}`);
      console.log(`   Message: ${response.data.msg}`);
      console.log(`   Success: ${response.data.success}`);
      console.log('');
    } else {
      console.log('❌ FAILED! Middleware returned error');
      console.log('');
      console.log('📊 Error Details:');
      console.log(`   Code: ${response.data?.code}`);
      console.log(`   Message: ${response.data?.msg}`);
      console.log(`   Success: ${response.data?.success}`);
      console.log('');
    }
    
  } catch (error) {
    console.error('❌ ERROR occurred:', error.message);
    console.log('');
    
    if (error.response) {
      console.error('📥 Middleware error response:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data
      });
      console.log('');
      
      if (error.response.data?.msg) {
        console.error('🔍 Error message from middleware:', error.response.data.msg);
        console.log('');
        
        // Check common errors
        if (error.response.data.msg.includes('parameter')) {
          console.log('💡 Troubleshooting: "Request parameter error"');
          console.log('   Possible causes:');
          console.log('   1. personSn contains invalid characters');
          console.log('   2. personSn is too long (should be < 20 chars)');
          console.log('   3. name contains special characters');
          console.log('   4. deviceKey is incorrect');
          console.log('   5. JSON format is wrong');
          console.log('');
          console.log('   Current values:');
          console.log(`   - personSn: "${testUser.personSn}" (length: ${testUser.personSn.length})`);
          console.log(`   - name: "${testUser.name}" (length: ${testUser.name.length})`);
          console.log(`   - deviceKey: "${config.deviceKey}" (length: ${config.deviceKey.length})`);
          console.log('');
        }
        
        if (error.response.data.msg.includes('authentication') || error.response.data.msg.includes('401')) {
          console.log('💡 Troubleshooting: Authentication error');
          console.log('   Possible causes:');
          console.log('   1. Device not connected to middleware');
          console.log('   2. Wrong deviceKey');
          console.log('   3. Wrong secret');
          console.log('');
        }
      }
    } else if (error.request) {
      console.error('❌ No response from middleware');
      console.error('   Check:');
      console.error(`   1. Middleware running at ${config.middlewareIP}:8190?`);
      console.error('   2. Network connection OK?');
      console.error('   3. Firewall blocking port 8190?');
    } else {
      console.error('❌ Request setup error:', error.message);
    }
  }
  
  console.log('='.repeat(80));
  console.log('🎯 Test completed');
  console.log('='.repeat(80));
  
  process.exit(0);
}

// Run test
testAddUserMinimal();

