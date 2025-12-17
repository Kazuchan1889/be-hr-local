const { Client } = require('pg');
require('dotenv').config();

async function diagnose() {
  const config = {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    ssl: {
      rejectUnauthorized: false
    },
    connectionTimeoutMillis: 5000 // 5 second timeout
  };

  console.log('\n=== Supabase Connection Diagnostic ===\n');
  console.log('Configuration:');
  console.log('  Host:', config.host);
  console.log('  Port:', config.port);
  console.log('  Database:', config.database);
  console.log('  User:', config.user);
  console.log('  Password:', config.password ? '***' + config.password.slice(-3) : 'NOT SET');
  console.log('\nAttempting connection...\n');

  const client = new Client(config);

  try {
    await client.connect();
    console.log('✓ Connection successful!\n');

    const res = await client.query('SELECT version(), current_database(), current_user, NOW()');
    console.log('Database Info:');
    console.log('  PostgreSQL Version:', res.rows[0].version.split(' ')[0], res.rows[0].version.split(' ')[1]);
    console.log('  Current Database:', res.rows[0].current_database);
    console.log('  Current User:', res.rows[0].current_user);
    console.log('  Server Time:', res.rows[0].now);

    console.log('\n✓ Supabase database is ready to use!\n');
    
    await client.end();
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Connection failed!');
    console.error('Error:', error.message);
    
    if (error.code) {
      console.error('Error Code:', error.code);
    }
    
    console.log('\nTroubleshooting:');
    console.log('1. Verify database password in Supabase Dashboard');
    console.log('2. Check if your IP is allowed (Supabase → Settings → Database → Connection Pooling)');
    console.log('3. Verify project is not paused');
    console.log('4. Try using connection pooler: db.aumrfaqjtaqmvmsuutoo.pooler.supabase.com:6543\n');
    
    process.exit(1);
  }
}

diagnose();

