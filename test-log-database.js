/**
 * Script untuk test database DeviceScanRecord
 * Jalankan: node test-log-database.js
 */

const db = require('./models');

async function testDatabase() {
  try {
    console.log('='.repeat(60));
    console.log('TEST DATABASE - Device Scan Records');
    console.log('='.repeat(60));
    console.log('');

    // 1. Test koneksi database
    console.log('1️⃣ Test koneksi database...');
    await db.sequelize.authenticate();
    console.log('✅ Koneksi database berhasil!');
    console.log('');

    // 2. Sync model (buat table jika belum ada)
    console.log('2️⃣ Sync model DeviceScanRecord...');
    await db.sequelize.sync({ alter: false }); // alter: false untuk tidak ubah struktur
    console.log('✅ Model berhasil di-sync!');
    console.log('');

    // 3. Cek apakah ada data
    console.log('3️⃣ Cek data yang ada di database...');
    const count = await db.DeviceScanRecord.count();
    console.log(`📊 Total records di database: ${count}`);
    console.log('');

    if (count > 0) {
      // 4. Ambil 5 data terakhir
      console.log('4️⃣ Ambil 5 data terakhir...');
      const latestRecords = await db.DeviceScanRecord.findAll({
        order: [['created_at', 'DESC']],
        limit: 5
      });

      console.log('📋 5 Data Terakhir:');
      console.log('-'.repeat(60));
      latestRecords.forEach((record, idx) => {
        console.log(`\n[${idx + 1}] ID: ${record.id}`);
        console.log(`    Device Key: ${record.deviceKey}`);
        console.log(`    Person SN: ${record.personSn}`);
        console.log(`    Person Name: ${record.personName}`);
        console.log(`    Face Flag: ${record.faceFlag}`);
        console.log(`    Palm Flag: ${record.palmFlag}`);
        console.log(`    Result Flag: ${record.resultFlag}`);
        console.log(`    Stranger Flag: ${record.strangerFlag}`);
        console.log(`    Record Time: ${record.recordTime} (${record.recordTimeTs ? new Date(record.recordTimeTs).toLocaleString('id-ID') : 'N/A'})`);
        console.log(`    Created At: ${new Date(record.created_at).toLocaleString('id-ID')}`);
      });
      console.log('-'.repeat(60));
    } else {
      console.log('⚠️  Tidak ada data di database.');
      console.log('');
      console.log('💡 Ini bisa terjadi karena:');
      console.log('   1. Device belum pernah kirim scan data ke backend');
      console.log('   2. Callback URL belum di-set di device');
      console.log('   3. Device tidak bisa akses backend (firewall/network issue)');
      console.log('');
      console.log('📌 Cara test:');
      console.log('   1. Pastikan backend berjalan: npm run dev');
      console.log('   2. Set callback URL di device (via tab Log)');
      console.log('   3. Lakukan scan biometrik di device fisik');
      console.log('   4. Cek console backend untuk log "SCAN RECEIVED"');
      console.log('   5. Jalankan script ini lagi untuk cek data masuk');
      console.log('');
      
      // 5. Insert sample data untuk test
      console.log('5️⃣ Insert sample data untuk test...');
      const sampleData = {
        deviceKey: '30EC19CE8B9D2A49',
        recordId: `TEST_${Date.now()}`,
        personSn: 'TEST001',
        personName: 'Test User',
        personType: 1,
        faceFlag: 1,
        palmFlag: 0,
        cardFlag: 0,
        fingerFlag: 0,
        resultFlag: 1,
        strangerFlag: 0,
        recordTime: Date.now(),
        recordTimeTs: new Date(),
        rawPayload: {
          test: true,
          source: 'test-log-database.js'
        }
      };

      const testRecord = await db.DeviceScanRecord.create(sampleData);
      console.log('✅ Sample data berhasil di-insert!');
      console.log(`   ID: ${testRecord.id}`);
      console.log('');

      // 6. Query ulang untuk memastikan
      console.log('6️⃣ Query ulang untuk memastikan data masuk...');
      const verifyCount = await db.DeviceScanRecord.count();
      console.log(`📊 Total records sekarang: ${verifyCount}`);
      console.log('');

      if (verifyCount > 0) {
        console.log('✅ Database working correctly!');
        console.log('');
        console.log('🎯 Silakan test dengan:');
        console.log('   1. Buka frontend → Device → Tab Log');
        console.log('   2. Klik "Refresh"');
        console.log('   3. Harusnya muncul data test yang baru saja di-insert');
      }
    }

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ TEST SELESAI');
    console.log('='.repeat(60));

  } catch (error) {
    console.error('');
    console.error('❌ ERROR:', error.message);
    console.error('');
    console.error('Stack trace:');
    console.error(error.stack);
  } finally {
    await db.sequelize.close();
    process.exit(0);
  }
}

// Run test
testDatabase();

