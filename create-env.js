const fs = require('fs');

const envContent = `# Supabase Database Configuration
DB_HOST=db.aumrfaqjtaqmvmsuutoo.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASS=Diona188

# Supabase Project Configuration
SUPABASE_URL=https://aumrfaqjtaqmvmsuutoo.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key_here

# Server Configuration
PORT=4000

# JWT Secret (ganti dengan secret key yang aman)
JWT_SECRET=your_jwt_secret_key_here_change_this_in_production

# Node Environment
NODE_ENV=development
`;

fs.writeFileSync('.env', envContent);
console.log('✅ File .env berhasil dibuat dengan konfigurasi Supabase!');

