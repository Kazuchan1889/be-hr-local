/**
 * Cleanup Invalid Scan Records
 * 
 * Menghapus record scan yang invalid (tidak punya personSn dan recordTime)
 * Record invalid ini terjadi karena bug di handleDeviceScan yang menerima
 * query request dari frontend dan salah disimpan sebagai scan record.
 */

const db = require('./models');

async function cleanupInvalidRecords() {
  console.log('='.repeat(80));
  console.log('🧹 CLEANUP: Invalid Scan Records');
  console.log('='.repeat(80));
  console.log('');

  try {
    // Step 1: Count invalid records
    console.log('📊 Step 1: Counting invalid records...');
    const invalidCount = await db.DeviceScanRecord.count({
      where: {
        [db.Sequelize.Op.and]: [
          {
            [db.Sequelize.Op.or]: [
              { personSn: null },
              { personSn: '' }
            ]
          },
          {
            [db.Sequelize.Op.or]: [
              { recordTime: null },
              { recordTime: 0 }
            ]
          }
        ]
      }
    });
    
    console.log(`   Found ${invalidCount} invalid records`);
    console.log('');

    if (invalidCount === 0) {
      console.log('✅ No invalid records found. Database is clean!');
      console.log('');
      return;
    }

    // Step 2: Show sample invalid records
    console.log('📋 Step 2: Sample invalid records (first 5):');
    const sampleInvalid = await db.DeviceScanRecord.findAll({
      where: {
        [db.Sequelize.Op.and]: [
          {
            [db.Sequelize.Op.or]: [
              { personSn: null },
              { personSn: '' }
            ]
          },
          {
            [db.Sequelize.Op.or]: [
              { recordTime: null },
              { recordTime: 0 }
            ]
          }
        ]
      },
      limit: 5,
      order: [['id', 'ASC']]
    });

    sampleInvalid.forEach(record => {
      console.log(`   ID: ${record.id}, personSn: ${record.personSn}, recordTime: ${record.recordTime}, created: ${record.created_at}`);
    });
    console.log('');

    // Step 3: Count valid records
    console.log('📊 Step 3: Counting valid records...');
    const validCount = await db.DeviceScanRecord.count({
      where: {
        personSn: {
          [db.Sequelize.Op.ne]: null,
          [db.Sequelize.Op.ne]: ''
        },
        recordTime: {
          [db.Sequelize.Op.ne]: null,
          [db.Sequelize.Op.gt]: 0
        }
      }
    });
    
    console.log(`   Found ${validCount} valid records (will be kept)`);
    console.log('');

    // Step 4: Show sample valid records
    if (validCount > 0) {
      console.log('📋 Step 4: Sample valid records (first 5):');
      const sampleValid = await db.DeviceScanRecord.findAll({
        where: {
          personSn: {
            [db.Sequelize.Op.ne]: null,
            [db.Sequelize.Op.ne]: ''
          },
          recordTime: {
            [db.Sequelize.Op.ne]: null,
            [db.Sequelize.Op.gt]: 0
          }
        },
        limit: 5,
        order: [['id', 'ASC']]
      });

      sampleValid.forEach(record => {
        console.log(`   ID: ${record.id}, personSn: ${record.personSn}, personName: ${record.personName}, recordTime: ${new Date(record.recordTime).toLocaleString('id-ID')}`);
      });
      console.log('');
    }

    // Step 5: Delete invalid records
    console.log('🗑️  Step 5: Deleting invalid records...');
    console.log('   This will delete records that have:');
    console.log('   - personSn: null OR empty');
    console.log('   - recordTime: null OR 0');
    console.log('');
    
    const deleted = await db.DeviceScanRecord.destroy({
      where: {
        [db.Sequelize.Op.and]: [
          {
            [db.Sequelize.Op.or]: [
              { personSn: null },
              { personSn: '' }
            ]
          },
          {
            [db.Sequelize.Op.or]: [
              { recordTime: null },
              { recordTime: 0 }
            ]
          }
        ]
      }
    });

    console.log(`   ✅ Deleted ${deleted} invalid records`);
    console.log('');

    // Step 6: Verify
    console.log('✅ Step 6: Verifying cleanup...');
    const remainingInvalid = await db.DeviceScanRecord.count({
      where: {
        [db.Sequelize.Op.and]: [
          {
            [db.Sequelize.Op.or]: [
              { personSn: null },
              { personSn: '' }
            ]
          },
          {
            [db.Sequelize.Op.or]: [
              { recordTime: null },
              { recordTime: 0 }
            ]
          }
        ]
      }
    });

    const totalRemaining = await db.DeviceScanRecord.count();

    console.log(`   Remaining invalid records: ${remainingInvalid}`);
    console.log(`   Total records in database: ${totalRemaining}`);
    console.log('');

    if (remainingInvalid === 0) {
      console.log('✅ SUCCESS! All invalid records have been cleaned up.');
      console.log('');
      console.log('📊 Final Statistics:');
      console.log(`   - Invalid records deleted: ${deleted}`);
      console.log(`   - Valid records remaining: ${totalRemaining}`);
      console.log('');
    } else {
      console.log('⚠️  WARNING: Some invalid records still remain.');
      console.log('');
    }

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    console.error('Stack:', error.stack);
  }

  console.log('='.repeat(80));
  console.log('🎉 Cleanup completed!');
  console.log('='.repeat(80));
  
  process.exit(0);
}

// Run cleanup
cleanupInvalidRecords().catch(error => {
  console.error('Cleanup failed:', error);
  process.exit(1);
});

