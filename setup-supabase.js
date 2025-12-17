require('dotenv').config();
const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n=== Setup Supabase Database ===\n');
console.log('Konfigurasi untuk Supabase Project: aumrfaqjtaqmvmsuutoo');
console.log('URL: https://aumrfaqjtaqmvmsuutoo.supabase.co\n');

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setup() {
  try {
    console.log('Silakan masukkan informasi berikut dari Supabase Dashboard:');
    console.log('(Bisa ditemukan di: Settings → Database dan Settings → API)\n');

    const dbPassword = await question('Database Password: ');
    const supabaseKey = await question('Supabase Anon Key: ');

    const envContent = `# Supabase Database Configuration
DB_HOST=db.aumrfaqjtaqmvmsuutoo.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASS=${dbPassword}

# Supabase API Configuration
SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co
SUPABASE_KEY=${supabaseKey}

# Server Configuration
PORT=4000

# JWT Secret
JWT_SECRET=hredia_jwt_secret_2024_absensi
`;

    fs.writeFileSync(path.join(__dirname, '.env'), envContent);
    console.log('\n✓ File .env berhasil dibuat!');
    console.log('\nLangkah selanjutnya:');
    console.log('1. Jalankan: npm run migrate');
    console.log('2. Admin account akan dibuat otomatis dengan:');
    console.log('   Username: admin');
    console.log('   Password: admin123\n');

    rl.close();
  } catch (error) {
    console.error('Error:', error);
    rl.close();
    process.exit(1);
  }
}

setup();

