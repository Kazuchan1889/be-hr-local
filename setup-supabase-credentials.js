const readline = require('readline');
const { Client } = require('pg');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function testPostgresConnection(connectionString) {
  const client = new Client({
    connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    const result = await client.query('SELECT version()');
    await client.end();
    return { success: true, version: result.rows[0].version };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function testSupabaseAPI(url, key) {
  try {
    const response = await axios.get(`${url}/rest/v1/`, {
      headers: {
        'apikey': key,
        'Authorization': `Bearer ${key}`
      },
      timeout: 5000,
      validateStatus: () => true
    });
    return { success: response.status === 200 || response.status === 401, status: response.status };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function setup() {
  console.log('\n╔═══════════════════════════════════════════════════╗');
  console.log('║   Supabase Connection Setup Assistant            ║');
  console.log('╚═══════════════════════════════════════════════════╝\n');
  
  console.log('Please provide your Supabase credentials.\n');
  console.log('You can find these in your Supabase Dashboard:');
  console.log('https://app.supabase.com → Select Project → Settings\n');
  
  // Get project URL
  const projectUrl = await question('1. Project URL (e.g., https://xxx.supabase.co): ');
  
  // Get connection string
  console.log('\n2. Database Connection String');
  console.log('   Go to: Settings → Database → Connection String');
  console.log('   Choose: Connection Pooling (recommended)');
  console.log('   Format: postgresql://postgres.xxx:[PASSWORD]@aws-0-xxx.pooler.supabase.com:6543/postgres');
  console.log('          OR: postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres\n');
  
  const connectionString = await question('   Connection String: ');
  
  // Get API keys
  console.log('\n3. API Keys (Go to: Settings → API)\n');
  const anonKey = await question('   Anon/Public Key: ');
  const serviceKey = await question('   Service Role Key (optional, press Enter to skip): ');
  
  console.log('\n\n📝 Testing credentials...\n');
  
  // Test API
  console.log('1. Testing API connection...');
  const apiTest = await testSupabaseAPI(projectUrl, anonKey);
  if (apiTest.success) {
    console.log('   ✅ API connection successful!');
  } else {
    console.log(`   ❌ API connection failed: ${apiTest.error || 'Status ' + apiTest.status}`);
  }
  
  // Test Database
  console.log('\n2. Testing database connection...');
  const dbTest = await testPostgresConnection(connectionString);
  if (dbTest.success) {
    console.log('   ✅ Database connection successful!');
    console.log(`   PostgreSQL version: ${dbTest.version.split(',')[0]}`);
  } else {
    console.log(`   ❌ Database connection failed: ${dbTest.error}`);
  }
  
  // Create .env file
  if (apiTest.success || dbTest.success) {
    console.log('\n\n💾 Saving credentials to .env file...');
    
    // Parse connection string to extract components
    let envContent = `# Supabase Configuration
# Generated on ${new Date().toISOString()}

# Project URL
SUPABASE_URL=${projectUrl}

# API Keys
SUPABASE_ANON_KEY=${anonKey}
${serviceKey ? `SUPABASE_SERVICE_ROLE_KEY=${serviceKey}` : '# SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here'}

# Database Connection (Full Connection String)
DATABASE_URL=${connectionString}

`;

    // Try to extract individual components from connection string
    try {
      const url = new URL(connectionString.replace('postgresql://', 'http://'));
      const [user, pass] = (url.username && url.password) 
        ? [url.username, url.password] 
        : url.pathname.split(':');
      
      envContent += `# Database Connection (Individual Components)
DB_HOST=${url.hostname}
DB_PORT=${url.port || 5432}
DB_NAME=${url.pathname.replace('/', '')}
DB_USER=${url.username}
DB_PASS=${url.password}

`;
    } catch (e) {
      console.log('   Note: Could not parse connection string components');
    }
    
    envContent += `# Server Configuration
PORT=4000

# JWT Secret (change this in production!)
JWT_SECRET=your-secret-key-${Math.random().toString(36).substring(7)}
`;
    
    const envPath = path.join(__dirname, '.env');
    fs.writeFileSync(envPath, envContent);
    
    console.log('   ✅ .env file created successfully!');
    console.log(`   Location: ${envPath}`);
    
    console.log('\n\n🚀 Next Steps:');
    console.log('   1. Review the .env file if needed');
    console.log('   2. Run: npm run migrate');
    console.log('   3. Run: npm start\n');
  } else {
    console.log('\n\n❌ Could not save credentials due to connection errors.');
    console.log('Please verify your credentials and try again.\n');
  }
  
  rl.close();
}

setup().catch(err => {
  console.error('Setup failed:', err);
  rl.close();
  process.exit(1);
});

