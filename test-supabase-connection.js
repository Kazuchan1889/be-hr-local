const { createClient } = require('@supabase/supabase-js');
const { Client } = require('pg');
require('dotenv').config();

async function testConnection() {
  console.log('=== Test Koneksi Supabase ===\n');
  
  // Test 1: Direct PostgreSQL Connection
  console.log('1. Testing Direct PostgreSQL Connection...');
  console.log('Host:', process.env.DB_HOST);
  console.log('Database:', process.env.DB_NAME);
  console.log('User:', process.env.DB_USER);
  console.log('Password:', process.env.DB_PASS ? '***' : 'NOT SET');
  
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    console.log('✅ PostgreSQL connection successful!\n');
    
    const result = await client.query('SELECT NOW()');
    console.log('Server time:', result.rows[0].now);
    
    await client.end();
  } catch (error) {
    console.log('❌ PostgreSQL connection failed!');
    console.log('Error:', error.message);
    console.log('\nTips untuk perbaikan:');
    console.log('1. Pastikan hostname Supabase benar (cek di dashboard Supabase)');
    console.log('2. Pastikan password benar (tanpa bracket [])');
    console.log('3. Pastikan database sudah aktif dan tidak di-pause');
    console.log('4. Cek koneksi internet Anda\n');
  }
  
  // Test 2: Supabase JS Client
  console.log('\n2. Testing Supabase JS Client...');
  try {
    const supabase = createClient(
      process.env.SUPABASE_URL || 'https://aumrfaqjtaqmvmsuutoo.supabase.co',
      process.env.SUPABASE_ANON_KEY || 'dummy_key'
    );
    console.log('✅ Supabase client initialized');
    console.log('Note: API key perlu diganti dengan yang benar untuk menggunakan Supabase client API\n');
  } catch (error) {
    console.log('❌ Supabase client initialization failed');
    console.log('Error:', error.message);
  }
}

testConnection().catch(console.error);

