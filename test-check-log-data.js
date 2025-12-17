/**
 * Quick Test: Check if log data exists in database
 */

const db = require('./models');

async function checkLogData() {
  console.log('='.repeat(60));
  console.log('🔍 QUICK CHECK: Device Scan Records');
  console.log('='.repeat(60));
  console.log('');

  try {
    // Count total records
    const total = await db.DeviceScanRecord.count();
    console.log(`📊 Total records: ${total}`);
    console.log('');

    if (total === 0) {
      console.log('⚠️  No data in database!');
      console.log('   Wait for device to send scan data.');
      process.exit(0);
    }

    // Get latest 5 records
    console.log('📋 Latest 5 records:');
    console.log('');

    const records = await db.DeviceScanRecord.findAll({
      order: [['created_at', 'DESC']],
      limit: 5
    });

    records.forEach((rec, idx) => {
      const time = rec.recordTime 
        ? new Date(rec.recordTime).toLocaleString('id-ID')
        : 'N/A';
      
      console.log(`${idx + 1}. ID: ${rec.id}`);
      console.log(`   Person SN: ${rec.personSn || 'N/A'}`);
      console.log(`   Person Name: ${rec.personName || 'N/A'}`);
      console.log(`   Scan Time: ${time}`);
      console.log(`   Result: ${rec.resultFlag === 1 ? '✅ Success' : rec.resultFlag === 2 ? '❌ Failed' : '❓ Unknown'}`);
      console.log(`   Created: ${new Date(rec.created_at).toLocaleString('id-ID')}`);
      console.log('');
    });

    console.log('='.repeat(60));
    console.log('✅ Data exists in database!');
    console.log('   Frontend should be able to display this data.');
    console.log('');
    console.log('📌 Next steps:');
    console.log('   1. Hard refresh browser: Ctrl + Shift + R');
    console.log('   2. Open tab "Log" in Device page');
    console.log('   3. Data should appear automatically!');
    console.log('='.repeat(60));

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
  }

  process.exit(0);
}

checkLogData();

