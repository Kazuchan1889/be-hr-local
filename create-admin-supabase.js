const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

async function createAdminSupabase() {
  try {
    console.log('🔐 Creating admin user via Supabase REST API...\n');
    
    // Check if users table exists by trying to query it
    console.log('Checking if database tables exist...');
    const { data: checkData, error: checkError } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (checkError) {
      if (checkError.code === 'PGRST116' || checkError.message.includes('not find the table')) {
        console.log('❌ Tables not found!');
        console.log('\nPlease run the database migration first:');
        console.log('1. Go to: https://app.supabase.com');
        console.log('2. Select your project');
        console.log('3. Click "SQL Editor" in the sidebar');
        console.log('4. Copy the contents of schema.sql');
        console.log('5. Paste and click "Run"');
        console.log('6. Then run this script again\n');
        process.exit(1);
      }
      throw checkError;
    }
    
    console.log('✓ Database tables found\n');
    
    // Check if admin already exists
    const { data: existingAdmin } = await supabase
      .from('users')
      .select('*')
      .eq('username', 'admin')
      .single();
    
    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log('Username: admin');
      console.log('\nUpdating password to: admin123\n');
      
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const { error: updateError } = await supabase
        .from('users')
        .update({ password: hashedPassword })
        .eq('username', 'admin');
      
      if (updateError) throw updateError;
      
      console.log('✓ Admin password updated successfully!');
    } else {
      console.log('Creating new admin user...\n');
      
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const { data, error } = await supabase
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
        }])
        .select();
      
      if (error) throw error;
      
      console.log('✓ Admin user created successfully!');
    }
    
    console.log('\n📧 Admin Credentials:');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('\n⚠️  IMPORTANT: Please change this password after first login!');
    console.log('\n✅ Setup complete! You can now start the server with: npm start');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\nPlease check:');
    console.log('1. Database migration has been run (schema.sql)');
    console.log('2. SUPABASE_URL and SUPABASE_KEY are correct in .env');
    console.log('3. Your Supabase project is active');
    process.exit(1);
  }
}

createAdminSupabase();

