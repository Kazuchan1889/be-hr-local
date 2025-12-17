/**
 * Diagnostic Script: Test Device Log Connection
 * 
 * Tes koneksi dan data flow untuk Device Log (Scan Records)
 * Device IP: 192.168.31.49
 * Middleware IP: 192.168.31.231:8190
 * Backend: localhost:4000
 */

const axios = require('axios');
const db = require('./models');

async function testDeviceLogConnection() {
  console.log('='.repeat(80));
  console.log('🔍 DIAGNOSTIC: Device Log Connection Test');
  console.log('='.repeat(80));
  console.log('');

  // Step 1: Check database connection
  console.log('📌 Step 1: Checking Database Connection...');
  try {
    await db.sequelize.authenticate();
    console.log('✅ Database connected successfully');
    console.log('');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }

  // Step 2: Check if DeviceScanRecord table exists
  console.log('📌 Step 2: Checking DeviceScanRecord Table...');
  try {
    const tableExists = await db.sequelize.query(
      `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'device_scan_records'`,
      { type: db.Sequelize.QueryTypes.SELECT }
    );
    
    if (tableExists.length > 0) {
      console.log('✅ DeviceScanRecord table exists');
      
      // Get record count
      const count = await db.DeviceScanRecord.count();
      console.log(`   Total records in database: ${count}`);
      
      if (count > 0) {
        // Show latest 5 records
        const latest = await db.DeviceScanRecord.findAll({
          order: [['created_at', 'DESC']],
          limit: 5
        });
        
        console.log('   Latest 5 records:');
        latest.forEach((record, idx) => {
          console.log(`   ${idx + 1}. Person: ${record.personName || 'N/A'} (SN: ${record.personSn || 'N/A'})`);
          console.log(`      Time: ${record.recordTimeTs || record.created_at}`);
          console.log(`      Device: ${record.deviceKey}`);
        });
      } else {
        console.log('   ⚠️  No records found in database yet');
        console.log('   This is normal if device hasn\'t sent any scan data');
      }
    } else {
      console.log('❌ DeviceScanRecord table not found');
      console.log('   Run migrations: npm run migrate');
    }
    console.log('');
  } catch (error) {
    console.error('❌ Error checking table:', error.message);
  }

  // Step 3: Test Backend Scan Endpoint
  console.log('📌 Step 3: Testing Backend Scan Endpoint...');
  try {
    // Simulate a device scan payload
    const testPayload = {
      deviceKey: '30EC19CE8B9D2A49',
      recordId: `TEST_${Date.now()}`,
      personSn: 'TEST001',
      personName: 'Test User',
      resultFlag: 1,
      faceFlag: 1,
      palmFlag: 0,
      recordTime: Date.now()
    };
    
    console.log('   Sending test payload to http://localhost:4000/api/device/scan');
    const response = await axios.post(
      'http://localhost:4000/api/device/scan',
      testPayload,
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: 5000
      }
    );
    
    console.log(`   ✅ Backend responded: ${response.status} ${response.statusText}`);
    console.log(`   Response: ${response.data}`);
    
    // Verify record was saved
    const savedRecord = await db.DeviceScanRecord.findOne({
      where: { recordId: testPayload.recordId }
    });
    
    if (savedRecord) {
      console.log('   ✅ Test record saved to database successfully');
      console.log(`   Record ID: ${savedRecord.id}`);
      
      // Clean up test record
      await savedRecord.destroy();
      console.log('   🧹 Test record cleaned up');
    } else {
      console.log('   ⚠️  Test record not found in database');
    }
    console.log('');
  } catch (error) {
    console.error('   ❌ Backend endpoint test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('   Make sure backend is running on port 4000');
    }
    console.log('');
  }

  // Step 4: Test Middleware Connection
  console.log('📌 Step 4: Testing Middleware Connection...');
  try {
    const middlewareUrl = 'http://192.168.31.231:8190/api/device/get?deviceKey=30EC19CE8B9D2A49&secret=123456';
    console.log(`   Testing: ${middlewareUrl}`);
    
    const response = await axios.get(middlewareUrl, { timeout: 5000 });
    
    if (response.data && response.data.success) {
      console.log('   ✅ Middleware connection successful');
      console.log(`   Device Status: ${response.data.msg || 'OK'}`);
    } else {
      console.log('   ⚠️  Middleware responded but returned error');
      console.log(`   Response: ${JSON.stringify(response.data)}`);
    }
    console.log('');
  } catch (error) {
    console.error('   ❌ Middleware connection failed:', error.message);
    console.error('   Make sure middleware is running at 192.168.31.231:8190');
    console.log('');
  }

  // Step 5: Firewall Check
  console.log('📌 Step 5: Firewall & Network Check...');
  console.log('   Backend should be able to receive requests from:');
  console.log('   - Device IP: 192.168.31.49 (port 10010)');
  console.log('   - Middleware IP: 192.168.31.231 (port 8190)');
  console.log('');
  console.log('   ⚠️  IMPORTANT: Make sure firewall allows incoming connections on port 4000');
  console.log('   Windows: netsh advfirewall firewall add rule name="Backend API" dir=in action=allow protocol=TCP localport=4000');
  console.log('   Linux: sudo ufw allow 4000/tcp');
  console.log('');

  // Step 6: Instructions for Device Configuration
  console.log('📌 Step 6: Device Callback URL Configuration...');
  console.log('   The device needs to be configured to send scan data to:');
  console.log(`   Callback URL: http://YOUR_BACKEND_IP:4000/api/device/scan`);
  console.log('');
  console.log('   Configuration methods:');
  console.log('   A) Via Device Web Interface (192.168.31.49):');
  console.log('      1. Login to device web interface');
  console.log('      2. Go to Communication Settings');
  console.log('      3. Set "Record Upload URL" = http://YOUR_BACKEND_IP:4000/api/device/scan');
  console.log('      4. Enable "Upload Record"');
  console.log('      5. Save settings');
  console.log('');
  console.log('   B) Via Middleware API (Automatic):');
  console.log('      Use the "Set Callback URL" button in the Log tab');
  console.log('      This will automatically configure the device via middleware');
  console.log('');

  // Summary
  console.log('='.repeat(80));
  console.log('📋 SUMMARY & NEXT STEPS:');
  console.log('='.repeat(80));
  console.log('');
  console.log('✅ Checklist:');
  console.log('   [ ] Database connected and DeviceScanRecord table exists');
  console.log('   [ ] Backend scan endpoint is working (POST /api/device/scan)');
  console.log('   [ ] Middleware is accessible (192.168.31.231:8190)');
  console.log('   [ ] Firewall allows incoming connections on port 4000');
  console.log('   [ ] Device callback URL is configured');
  console.log('');
  console.log('🔧 If no data appears in Log tab:');
  console.log('   1. Make sure device is online and connected to middleware');
  console.log('   2. Configure callback URL (use button in frontend or device web interface)');
  console.log('   3. Perform a face/palm scan on the device (192.168.31.49)');
  console.log('   4. Check backend console for "[Device Scan] ===== SCAN RECEIVED ====="');
  console.log('   5. Refresh the Log tab in frontend');
  console.log('');
  console.log('📞 If issues persist, check backend logs when someone scans:');
  console.log('   Look for: "[Device Scan] ⭐ RECEIVED FROM DEVICE IP 192.168.31.49"');
  console.log('');
  console.log('='.repeat(80));

  process.exit(0);
}

// Run diagnostic
testDeviceLogConnection().catch(error => {
  console.error('Diagnostic failed:', error);
  process.exit(1);
});

