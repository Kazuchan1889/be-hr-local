const db = require('./models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function createAdmin() {
  try {
    await db.sequelize.authenticate();
    console.log('✓ Database connected');

    // Check if admin already exists
    const existingAdmin = await db.User.findOne({ where: { username: 'admin' } });
    
    if (existingAdmin) {
      console.log('⚠ Admin user already exists!');
      console.log('Username: admin');
      console.log('Updating password to: admin123');
      
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await existingAdmin.update({ password: hashedPassword });
      console.log('✓ Admin password updated successfully!');
    } else {
      console.log('Creating new admin user...');
      
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const admin = await db.User.create({
        username: 'admin',
        password: hashedPassword,
        name: 'Administrator',
        role: 'admin',
        email: 'admin@hredia.com',
        employeeId: 'ADM001',
        position: 'System Administrator',
        employmentStatus: 'permanent',
        startDate: new Date(),
        isActive: true
      });

      console.log('✓ Admin user created successfully!');
      console.log('\nAdmin Credentials:');
      console.log('Username: admin');
      console.log('Password: admin123');
      console.log('\n⚠ PENTING: Silakan ganti password ini setelah login pertama kali!');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    console.log('\nPastikan:');
    console.log('1. Database sudah termigrasi (npm run migrate)');
    console.log('2. Konfigurasi .env sudah benar');
    console.log('3. Database Supabase bisa diakses');
    process.exit(1);
  }
}

createAdmin();

