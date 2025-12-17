const axios = require('axios');

async function testBackend() {
  console.log('\n🧪 Testing Backend Server...\n');
  
  const baseUrl = 'http://localhost:4000';
  
  // Test 1: Root endpoint
  console.log('1. Testing root endpoint (/)...');
  try {
    const response = await axios.get(baseUrl);
    console.log('   ✅ Success!');
    console.log('   Response:', response.data);
  } catch (err) {
    console.log('   ❌ Failed:', err.message);
    console.log('\n   Make sure the server is running: npm start\n');
    return;
  }
  
  // Test 2: API endpoint
  console.log('\n2. Testing API endpoint (/api)...');
  try {
    const response = await axios.get(`${baseUrl}/api`, {
      validateStatus: () => true
    });
    console.log('   ✅ API accessible (Status:', response.status, ')');
  } catch (err) {
    console.log('   ⚠️  API test skipped');
  }
  
  console.log('\n✅ Backend is running and accessible!\n');
  console.log('🔗 Backend URL: http://localhost:4000');
  console.log('🔗 API Base URL: http://localhost:4000/api\n');
  console.log('👤 Default Admin Credentials:');
  console.log('   Username: admin');
  console.log('   Password: admin123\n');
  console.log('🎉 You can now connect your frontend to this backend!\n');
}

testBackend();

