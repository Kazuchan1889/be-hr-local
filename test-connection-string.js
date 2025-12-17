const { Client } = require('pg');
const url = require('url');

console.log('\n=== Test Supabase Connection String ===\n');
console.log('Paste connection string Anda dari Supabase Dashboard');
console.log('Format: postgresql://USER:PASSWORD@HOST:PORT/DATABASE\n');

// Get connection string from command line argument
const connectionString = process.argv[2];

if (!connectionString) {
  console.log('Usage: node test-connection-string.js "postgresql://..."');
  console.log('\nContoh:');
  console.log('  node test-connection-string.js "postgresql://postgres.abc:[password]@aws-0-region.pooler.supabase.com:6543/postgres"\n');
  console.log('📋 Cara mendapatkan connection string:');
  console.log('   1. Buka https://supabase.com/dashboard');
  console.log('   2. Pilih project Anda');
  console.log('   3. Klik Settings > Database');
  console.log('   4. Scroll ke "Connection string" section');
  console.log('   5. Pilih tab "URI"');
  console.log('   6. Copy string tersebut dan ganti [YOUR-PASSWORD] dengan password Anda');
  console.log('   7. Jalankan: node test-connection-string.js "connection-string-anda"\n');
  process.exit(1);
}

async function testConnectionString(connStr) {
  try {
    // Parse connection string
    console.log('Parsing connection string...\n');
    
    const parsed = new URL(connStr);
    
    const config = {
      host: parsed.hostname,
      port: parsed.port || 5432,
      database: parsed.pathname.substring(1) || 'postgres',
      user: parsed.username,
      password: decodeURIComponent(parsed.password),
      ssl: {
        rejectUnauthorized: false
      }
    };
    
    console.log('Configuration:');
    console.log('  Host:', config.host);
    console.log('  Port:', config.port);
    console.log('  Database:', config.database);
    console.log('  User:', config.user);
    console.log('  Password:', config.password ? '***' + config.password.slice(-4) : 'NOT SET');
    console.log('  SSL: Enabled\n');
    
    console.log('Testing connection...\n');
    
    const client = new Client(config);
    
    await client.connect();
    console.log('✅ CONNECTION SUCCESSFUL!\n');
    
    // Test query
    const versionResult = await client.query('SELECT version()');
    console.log('PostgreSQL Version:');
    console.log(' ', versionResult.rows[0].version.split(',')[0]);
    
    const timeResult = await client.query('SELECT NOW()');
    console.log('\nServer Time:', timeResult.rows[0].now);
    
    // List existing tables
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    console.log('\nExisting Tables:', tablesResult.rows.length);
    if (tablesResult.rows.length > 0) {
      tablesResult.rows.forEach(row => {
        console.log('  -', row.table_name);
      });
    } else {
      console.log('  (No tables yet - ready for migration)');
    }
    
    await client.end();
    
    console.log('\n✅ Koneksi berhasil! Sekarang update file .env Anda:\n');
    console.log(`DB_HOST=${config.host}`);
    console.log(`DB_PORT=${config.port}`);
    console.log(`DB_NAME=${config.database}`);
    console.log(`DB_USER=${config.user}`);
    console.log(`DB_PASS=${config.password}`);
    console.log('\nSetelah update .env, jalankan:');
    console.log('  npm run migrate\n');
    
  } catch (error) {
    console.log('\n❌ CONNECTION FAILED!\n');
    console.log('Error:', error.message);
    console.log('\n📌 Troubleshooting:');
    
    if (error.message.includes('ENOTFOUND')) {
      console.log('  - Hostname tidak ditemukan');
      console.log('  - Pastikan connection string benar dari Supabase dashboard');
    } else if (error.message.includes('password authentication failed')) {
      console.log('  - Password salah');
      console.log('  - Pastikan [YOUR-PASSWORD] sudah diganti dengan password yang benar');
      console.log('  - Jika password mengandung karakter khusus, pastikan di-encode dengan benar');
    } else if (error.message.includes('Tenant or user not found')) {
      console.log('  - Project reference atau user salah');
      console.log('  - Project mungkin sedang di-pause');
      console.log('  - Cek di Supabase dashboard apakah project aktif');
    } else if (error.message.includes('timeout')) {
      console.log('  - Connection timeout');
      console.log('  - Cek koneksi internet Anda');
      console.log('  - Project mungkin sedang starting up (tunggu beberapa menit)');
    }
    console.log('\n');
  }
}

testConnectionString(connectionString);

