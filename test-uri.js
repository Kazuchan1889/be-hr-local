const { Client } = require('pg');

// Get URI from command line argument or use default pattern
const uri = process.argv[2];

if (!uri) {
  console.log('\n=== Supabase Connection URI Tester ===\n');
  console.log('Usage: node test-uri.js "postgresql://user:password@host:port/database"');
  console.log('\nUntuk mendapatkan URI yang benar:');
  console.log('1. Buka https://app.supabase.com');
  console.log('2. Pilih project Anda');
  console.log('3. Settings → Database → Connection string');
  console.log('4. Copy URI dan ganti [YOUR-PASSWORD] dengan password Anda (Diona188)');
  console.log('\nContoh URI:');
  console.log('postgresql://postgres.aumrfaqjtaqmvmsuutoo:Diona188@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres\n');
  process.exit(1);
}

async function testUri() {
  console.log('\n=== Testing Supabase Connection ===\n');
  console.log('URI:', uri.replace(/:[^:@]+@/, ':***@')); // Hide password in output
  console.log();

  const client = new Client({
    connectionString: uri,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000
  });

  try {
    console.log('Connecting...');
    await client.connect();
    console.log('✓ Connected!\n');

    const res = await client.query('SELECT version(), current_database(), current_user');
    console.log('Database Info:');
    console.log('  Database:', res.rows[0].current_database);
    console.log('  User:', res.rows[0].current_user);
    console.log('  PostgreSQL:', res.rows[0].version.split('\n')[0]);

    console.log('\n✓ Connection successful! Sekarang update .env dengan konfigurasi ini.\n');
    
    // Parse URI to show individual components
    const url = new URL(uri);
    console.log('Update .env dengan:');
    console.log(`DB_HOST=${url.hostname}`);
    console.log(`DB_PORT=${url.port}`);
    console.log(`DB_NAME=${url.pathname.slice(1)}`);
    console.log(`DB_USER=${url.username}`);
    console.log(`DB_PASS=${url.password}`);
    console.log();

    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Connection failed!');
    console.error('Error:', error.message);
    console.error('\nPastikan:');
    console.error('1. URI lengkap dan benar');
    console.error('2. Password sudah diganti dengan yang benar');
    console.error('3. Project Supabase tidak dalam status PAUSED\n');
    process.exit(1);
  }
}

testUri();

