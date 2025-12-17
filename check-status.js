const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config();

async function checkStatus() {
  console.log('\n╔════════════════════════════════════════════════╗');
  console.log('║     Backend Setup Status Check                ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  let allGood = true;

  // Check 1: .env file exists
  console.log('1. Checking .env file...');
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    console.log('   ✅ .env file exists');
    
    // Check specific variables
    const checks = [
      { key: 'SUPABASE_URL', value: process.env.SUPABASE_URL },
      { key: 'SUPABASE_ANON_KEY', value: process.env.SUPABASE_ANON_KEY },
      { key: 'DATABASE_URL', value: process.env.DATABASE_URL },
      { key: 'DB_HOST', value: process.env.DB_HOST }
    ];
    
    checks.forEach(check => {
      if (check.value && check.value !== 'your_supabase_anon_key_here') {
        console.log(`   ✅ ${check.key} is set`);
      } else {
        console.log(`   ⚠️  ${check.key} is not configured`);
        allGood = false;
      }
    });
  } else {
    console.log('   ❌ .env file not found');
    allGood = false;
  }

  // Check 2: node_modules
  console.log('\n2. Checking dependencies...');
  if (fs.existsSync(path.join(__dirname, 'node_modules'))) {
    console.log('   ✅ Dependencies installed');
  } else {
    console.log('   ❌ Dependencies not installed. Run: npm install');
    allGood = false;
  }

  // Check 3: Database connection
  console.log('\n3. Testing database connection...');
  
  const connectionString = process.env.DATABASE_URL;
  if (connectionString && connectionString !== 'postgresql://postgres:[Diona188]@db.aumrfaqjtaqmvmsuutoo.supabase.co:5432/postgres') {
    const client = new Client({
      connectionString,
      ssl: { rejectUnauthorized: false }
    });

    try {
      await client.connect();
      console.log('   ✅ Database connection successful!');
      
      // Check if tables exist
      const result = await client.query(`
        SELECT COUNT(*) as count 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      `);
      
      if (parseInt(result.rows[0].count) > 0) {
        console.log('   ✅ Database tables exist (migration already done)');
      } else {
        console.log('   ⚠️  Database connected but tables not created');
        console.log('      Run: npm run migrate');
        allGood = false;
      }
      
      await client.end();
    } catch (err) {
      console.log(`   ❌ Database connection failed: ${err.message}`);
      allGood = false;
    }
  } else {
    console.log('   ⚠️  DATABASE_URL not configured correctly');
    console.log('      The connection string still uses the old host');
    allGood = false;
  }

  // Summary
  console.log('\n╔════════════════════════════════════════════════╗');
  if (allGood) {
    console.log('║  ✅ ALL GOOD! Your backend is ready!          ║');
    console.log('╚════════════════════════════════════════════════╝\n');
    console.log('🚀 You can now start your backend:');
    console.log('   npm start\n');
    console.log('📝 Default admin credentials:');
    console.log('   Username: admin');
    console.log('   Password: admin123\n');
  } else {
    console.log('║  ⚠️  Setup incomplete                          ║');
    console.log('╚════════════════════════════════════════════════╝\n');
    console.log('📋 Next steps:\n');
    
    if (!process.env.DATABASE_URL || process.env.DATABASE_URL.includes('db.aumrfaqjtaqmvmsuutoo')) {
      console.log('1. Get your Connection Pooling URL from Supabase:');
      console.log('   https://app.supabase.com → Settings → Database');
      console.log('   Look for "Connection Pooling" section\n');
      console.log('2. Run the setup assistant:');
      console.log('   npm run setup-supabase\n');
    }
    
    if (!fs.existsSync(path.join(__dirname, 'node_modules'))) {
      console.log('   npm install\n');
    }
    
    console.log('   npm run migrate\n');
    console.log('   npm start\n');
    
    console.log('📖 Read the quick start guide:');
    console.log('   QUICK_START.md\n');
  }
}

checkStatus().catch(err => {
  console.error('Status check failed:', err);
  process.exit(1);
});

