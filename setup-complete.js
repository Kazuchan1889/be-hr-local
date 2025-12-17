const db = require('./models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function setupComplete() {
  try {
    console.log('\n=== Starting Supabase Database Setup ===\n');
    
    // Test connection
    console.log('1. Testing database connection...');
    await db.sequelize.authenticate();
    console.log('✓ Database connected successfully!\n');

    // Run migration
    console.log('2. Running database migration...');
    await db.sequelize.sync({ alter: true });
    console.log('✓ All tables created/updated successfully!\n');

    // Create admin user
    console.log('3. Creating admin user...');
    const existingAdmin = await db.User.findOne({ where: { username: 'admin' } });
    
    if (existingAdmin) {
      console.log('⚠ Admin user already exists. Updating password...');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await existingAdmin.update({ password: hashedPassword });
      console.log('✓ Admin password updated to: admin123\n');
    } else {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await db.User.create({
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
      console.log('✓ Admin user created successfully!\n');
    }

    console.log('=== Setup Complete! ===\n');
    console.log('Admin Credentials:');
    console.log('  Username: admin');
    console.log('  Password: admin123\n');
    console.log('⚠ IMPORTANT: Change this password after first login!\n');
    
    // Show table summary
    const [tables] = await db.sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);
    
    console.log('Tables created:');
    tables.forEach(t => console.log('  -', t.table_name));
    console.log();

    await db.sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Error:', error.message);
    console.error('\nDetails:', error);
    process.exit(1);
  }
}

setupComplete();

