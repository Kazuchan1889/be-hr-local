const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
const fs = require('fs');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

async function setupAll() {
  console.log('🚀 HRedia Backend Setup for Supabase\n');
  console.log('='.repeat(50));
  
  // Step 1: Test Supabase REST API connection
  console.log('\n1️⃣  Testing Supabase REST API connection...');
  try {
    const { data, error } = await supabase.from('users').select('count').limit(1);
    // PGRST116 means table doesn't exist, which is OK - it means API works
    if (error && error.code !== 'PGRST116' && !error.message.includes('Could not find the table')) {
      console.log('   ❌ REST API Error:', error.message);
      throw new Error('Supabase REST API tidak dapat diakses');
    }
    console.log('   ✅ Supabase REST API connected!');
  } catch (e) {
    console.log('   ❌ Failed:', e.message);
    console.log('\n⚠️  Pastikan:');
    console.log('   - SUPABASE_URL benar di .env');
    console.log('   - SUPABASE_KEY benar di .env');
    console.log('   - Internet connection aktif');
    process.exit(1);
  }
  
  // Step 2: Check if tables exist
  console.log('\n2️⃣  Checking if database tables exist...');
  const { data: usersCheck, error: usersError } = await supabase
    .from('users')
    .select('id')
    .limit(1);
  
  // Table exists if: no error, OR error is not about missing table
  const tableNotFoundError = usersError && (usersError.code === 'PGRST116' || usersError.message.includes('Could not find the table'));
  const tablesExist = !tableNotFoundError;
  
  if (!tablesExist) {
    console.log('   ⚠️  Tables not found - need to create them');
    console.log('\n📋 Please follow these steps:\n');
    console.log('   1. Open https://app.supabase.com');
    console.log('   2. Select your project: aumrfaqjtaqmvmsuutoo');
    console.log('   3. Check if project is PAUSED - if yes, click RESUME');
    console.log('   4. Go to "SQL Editor" in the left sidebar');
    console.log('   5. Click "New Query"');
    console.log('   6. Open the file: BE/schema.sql');
    console.log('   7. Copy ALL contents and paste into SQL Editor');
    console.log('   8. Click "Run" button (or press Ctrl+Enter)');
    console.log('   9. Wait for "Success" message');
    console.log('   10. Run this script again: npm run setup-all\n');
    
    console.log('💡 Tip: File schema.sql berisi semua tabel yang dibutuhkan');
    
    // Show first few lines of schema.sql as preview
    try {
      const schemaContent = fs.readFileSync('./schema.sql', 'utf8');
      const lines = schemaContent.split('\n').slice(0, 10).join('\n');
      console.log('\n📄 Preview schema.sql (first 10 lines):');
      console.log('-'.repeat(50));
      console.log(lines);
      console.log('... (dan seterusnya)');
      console.log('-'.repeat(50));
    } catch (e) {
      // schema.sql might not exist in current directory
    }
    
    process.exit(0);
  }
  
  console.log('   ✅ Tables found!');
  
  // Step 3: Create admin user
  console.log('\n3️⃣  Creating admin user...');
  
  try {
    // Check if admin exists
    const { data: existingAdmin } = await supabase
      .from('users')
      .select('*')
      .eq('username', 'admin')
      .single();
    
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    if (existingAdmin) {
      console.log('   ⚠️  Admin already exists, updating password...');
      const { error: updateError } = await supabase
        .from('users')
        .update({ password: hashedPassword })
        .eq('username', 'admin');
      
      if (updateError) throw updateError;
      console.log('   ✅ Admin password updated!');
    } else {
      console.log('   Creating new admin user...');
      const { error: insertError } = await supabase
        .from('users')
        .insert([{
          username: 'admin',
          password: hashedPassword,
          name: 'Administrator',
          role: 'admin',
          email: 'admin@hredia.com',
          employeeId: 'ADM001',
          position: 'System Administrator',
          employmentStatus: 'permanent',
          startDate: new Date().toISOString().split('T')[0],
          isActive: true
        }]);
      
      if (insertError) throw insertError;
      console.log('   ✅ Admin user created!');
    }
  } catch (e) {
    console.log('   ❌ Failed:', e.message);
    process.exit(1);
  }
  
  // Step 4: Summary
  console.log('\n' + '='.repeat(50));
  console.log('✅ Setup Complete!\n');
  console.log('📧 Admin Credentials:');
  console.log('   Username: admin');
  console.log('   Password: admin123');
  console.log('\n⚠️  IMPORTANT: Change password after first login!\n');
  console.log('🚀 Start server with: npm start');
  console.log('🔧 Dev mode with: npm run dev');
  console.log('='.repeat(50) + '\n');
  
  process.exit(0);
}

setupAll().catch(error => {
  console.error('\n❌ Setup failed:', error.message);
  process.exit(1);
});

