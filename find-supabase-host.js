const { Client } = require('pg');
const dns = require('dns').promises;

const projectRef = 'aumrfaqjtaqmvmsuutoo'; // dari URL Supabase Anda
const password = 'Diona188';

const possibleHosts = [
  `db.${projectRef}.supabase.co`,                    // Format lama
  `aws-0-ap-southeast-1.pooler.supabase.com`,       // Pooler Asia
  `aws-0-us-west-1.pooler.supabase.com`,            // Pooler US
  `aws-0-eu-west-1.pooler.supabase.com`,            // Pooler EU
  `aws-0-eu-central-1.pooler.supabase.com`,         // Pooler EU Central
];

async function testHost(host, port, user) {
  console.log(`\nTesting: ${user}@${host}:${port}`);
  
  // First, check DNS resolution
  try {
    const addresses = await dns.resolve4(host);
    console.log(`  ✓ DNS resolved: ${addresses[0]}`);
  } catch (err) {
    console.log(`  ✗ DNS failed: ${err.message}`);
    return false;
  }
  
  // Then try to connect
  const client = new Client({
    host,
    port,
    database: 'postgres',
    user,
    password,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 5000,
  });

  try {
    await client.connect();
    console.log('  ✅ CONNECTION SUCCESS!');
    
    const result = await client.query('SELECT version()');
    console.log('  PostgreSQL version:', result.rows[0].version.split(',')[0]);
    
    await client.end();
    return true;
  } catch (error) {
    console.log(`  ✗ Connection failed: ${error.message}`);
    return false;
  }
}

async function findWorkingHost() {
  console.log('=== Mencari Hostname Supabase yang Benar ===\n');
  console.log('Project Reference:', projectRef);
  console.log('Testing multiple hostname formats...\n');
  
  // Test direct connection (port 5432)
  console.log('\n--- Testing Direct Connection (Port 5432) ---');
  for (const host of possibleHosts) {
    const success = await testHost(host, 5432, 'postgres');
    if (success) {
      console.log('\n🎉 FOUND WORKING CONFIGURATION!');
      console.log('\nUpdate your .env file with:');
      console.log(`DB_HOST=${host}`);
      console.log(`DB_PORT=5432`);
      console.log(`DB_USER=postgres`);
      console.log(`DB_NAME=postgres`);
      return;
    }
  }
  
  // Test pooler connection (port 6543)
  console.log('\n--- Testing Connection Pooler (Port 6543) ---');
  for (const host of possibleHosts) {
    const success = await testHost(host, 6543, `postgres.${projectRef}`);
    if (success) {
      console.log('\n🎉 FOUND WORKING CONFIGURATION!');
      console.log('\nUpdate your .env file with:');
      console.log(`DB_HOST=${host}`);
      console.log(`DB_PORT=6543`);
      console.log(`DB_USER=postgres.${projectRef}`);
      console.log(`DB_NAME=postgres`);
      return;
    }
  }
  
  console.log('\n\n❌ Tidak dapat menemukan konfigurasi yang bekerja.');
  console.log('\n📋 Silakan dapatkan connection string yang benar dari Supabase Dashboard:');
  console.log('   1. Buka https://supabase.com/dashboard/project/' + projectRef);
  console.log('   2. Klik Settings > Database');
  console.log('   3. Scroll ke "Connection string"');
  console.log('   4. Copy URI connection string');
  console.log('   5. Parse informasi host, port, user, dan password dari string tersebut\n');
  
  console.log('📌 Kemungkinan penyebab:');
  console.log('   - Project sedang di-pause (free tier)');
  console.log('   - Project belum selesai provisioning');
  console.log('   - Password salah');
  console.log('   - Region berbeda dari yang dicoba\n');
}

findWorkingHost().catch(console.error);

