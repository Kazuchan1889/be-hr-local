const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('\n=== Update Konfigurasi Supabase ===\n');
console.log('Silakan masukkan informasi dari Supabase Dashboard Anda.');
console.log('(Tekan Enter untuk menggunakan nilai default)\n');

const questions = [
  {
    key: 'DB_HOST',
    question: 'DB_HOST (contoh: aws-0-xx-xxx.pooler.supabase.com): ',
    default: 'db.aumrfaqjtaqmvmsuutoo.supabase.co'
  },
  {
    key: 'DB_PORT',
    question: 'DB_PORT (5432 untuk direct, 6543 untuk pooler): ',
    default: '5432'
  },
  {
    key: 'DB_USER',
    question: 'DB_USER (contoh: postgres.xxxxx atau postgres): ',
    default: 'postgres'
  },
  {
    key: 'DB_PASS',
    question: 'DB_PASS (password database, tanpa bracket): ',
    default: 'Diona188'
  },
  {
    key: 'DB_NAME',
    question: 'DB_NAME: ',
    default: 'postgres'
  },
  {
    key: 'SUPABASE_URL',
    question: 'SUPABASE_URL: ',
    default: 'https://aumrfaqjtaqmvmsuutoo.supabase.co'
  },
  {
    key: 'SUPABASE_ANON_KEY',
    question: 'SUPABASE_ANON_KEY (dari Settings > API): ',
    default: 'your_supabase_anon_key_here'
  },
  {
    key: 'JWT_SECRET',
    question: 'JWT_SECRET (untuk authentication): ',
    default: 'hredia_jwt_secret_key_2024_change_this_in_production'
  }
];

const config = {
  PORT: '4000',
  NODE_ENV: 'development'
};

function askQuestion(index) {
  if (index >= questions.length) {
    // All questions answered, write .env file
    let envContent = '# Supabase Database Configuration\n';
    envContent += `DB_HOST=${config.DB_HOST}\n`;
    envContent += `DB_PORT=${config.DB_PORT}\n`;
    envContent += `DB_NAME=${config.DB_NAME}\n`;
    envContent += `DB_USER=${config.DB_USER}\n`;
    envContent += `DB_PASS=${config.DB_PASS}\n\n`;
    
    envContent += '# Supabase Project Configuration\n';
    envContent += `SUPABASE_URL=${config.SUPABASE_URL}\n`;
    envContent += `SUPABASE_ANON_KEY=${config.SUPABASE_ANON_KEY}\n\n`;
    
    envContent += '# Server Configuration\n';
    envContent += `PORT=${config.PORT}\n\n`;
    
    envContent += '# JWT Secret\n';
    envContent += `JWT_SECRET=${config.JWT_SECRET}\n\n`;
    
    envContent += '# Node Environment\n';
    envContent += `NODE_ENV=${config.NODE_ENV}\n`;
    
    fs.writeFileSync('.env', envContent);
    console.log('\n✅ File .env berhasil di-update!');
    console.log('\nSelanjutnya, jalankan:');
    console.log('  node test-supabase-connection.js  (untuk test koneksi)');
    console.log('  npm run migrate                   (untuk membuat tabel)\n');
    
    rl.close();
    return;
  }

  const q = questions[index];
  rl.question(`${q.question}[${q.default}] `, (answer) => {
    config[q.key] = answer.trim() || q.default;
    askQuestion(index + 1);
  });
}

// Start asking questions
askQuestion(0);

