/**
 * Migration Script: Create device_scan_records Table
 * 
 * Membuat table device_scan_records jika belum ada
 * Dan ensure struktur table sesuai dengan model DeviceScanRecord
 */

const { sequelize } = require('./models');
const db = require('./models');

async function createDeviceScanTable() {
  console.log('='.repeat(80));
  console.log('📦 MIGRATION: Create device_scan_records Table');
  console.log('='.repeat(80));
  console.log('');

  try {
    // Step 1: Check if table exists
    console.log('📌 Step 1: Checking if table exists...');
    const [results] = await sequelize.query(
      `SELECT table_name FROM information_schema.tables 
       WHERE table_schema = 'public' AND table_name = 'device_scan_records'`
    );
    
    const tableExists = results.length > 0;
    
    if (tableExists) {
      console.log('✅ Table device_scan_records already exists');
      console.log('');
      
      // Check record count
      const count = await db.DeviceScanRecord.count();
      console.log(`   Total records: ${count}`);
      console.log('');
      
      // Show table structure
      console.log('📊 Table structure:');
      const [columns] = await sequelize.query(
        `SELECT column_name, data_type, is_nullable 
         FROM information_schema.columns 
         WHERE table_name = 'device_scan_records' 
         ORDER BY ordinal_position`
      );
      
      columns.forEach(col => {
        console.log(`   - ${col.column_name}: ${col.data_type} ${col.is_nullable === 'NO' ? '(NOT NULL)' : ''}`);
      });
      console.log('');
      
    } else {
      console.log('⚠️  Table device_scan_records NOT FOUND');
      console.log('');
      
      // Step 2: Create table
      console.log('📌 Step 2: Creating table...');
      
      await db.DeviceScanRecord.sync({ force: false });
      
      console.log('✅ Table device_scan_records created successfully');
      console.log('');
      
      // Verify
      const [verifyResults] = await sequelize.query(
        `SELECT table_name FROM information_schema.tables 
         WHERE table_schema = 'public' AND table_name = 'device_scan_records'`
      );
      
      if (verifyResults.length > 0) {
        console.log('✅ Verification: Table exists');
      } else {
        console.log('❌ Verification failed: Table not found');
      }
      console.log('');
    }
    
    // Step 3: Show indexes
    console.log('📌 Step 3: Checking indexes...');
    const [indexes] = await sequelize.query(
      `SELECT indexname, indexdef 
       FROM pg_indexes 
       WHERE tablename = 'device_scan_records'`
    );
    
    if (indexes.length > 0) {
      console.log(`   Found ${indexes.length} indexes:`);
      indexes.forEach(idx => {
        console.log(`   - ${idx.indexname}`);
      });
    } else {
      console.log('   No indexes found (will be created automatically)');
    }
    console.log('');
    
    // Summary
    console.log('='.repeat(80));
    console.log('📋 SUMMARY:');
    console.log('='.repeat(80));
    console.log('');
    
    if (tableExists) {
      console.log('✅ Table device_scan_records is ready');
      console.log('✅ No migration needed');
    } else {
      console.log('✅ Table device_scan_records created successfully');
      console.log('✅ Ready to receive scan data from device');
    }
    
    console.log('');
    console.log('🚀 Next steps:');
    console.log('   1. Make sure backend is running: npm start');
    console.log('   2. Configure device callback URL (via frontend)');
    console.log('   3. Scan at device (192.168.31.49)');
    console.log('   4. Check frontend tab "Log" - data should appear');
    console.log('');
    console.log('='.repeat(80));

  } catch (error) {
    console.error('❌ Error:', error);
    console.error('Stack:', error.stack);
    console.log('');
    console.log('⚠️  Migration failed. Check error above.');
    process.exit(1);
  }

  process.exit(0);
}

// Run migration
createDeviceScanTable().catch(error => {
  console.error('Migration failed:', error);
  process.exit(1);
});

