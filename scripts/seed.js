require('dotenv').config();
const bcrypt = require('bcrypt');
const sequelize = require('../config/database');
const User = require('../models/usersModel');

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established.');
    
    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('🗑️  Clearing existing data...');
    await User.destroy({ where: {}, truncate: true, cascade: true });
    
    // Create sample users
    console.log('👥 Creating sample users...');
    const hashedPassword1 = await bcrypt.hash('password123', 10);
    const hashedPassword2 = await bcrypt.hash('password456', 10);
    const hashedPassword3 = await bcrypt.hash('password789', 10);
    
    const users = await User.bulkCreate([
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: hashedPassword1,
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: hashedPassword2,
      },
      {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: hashedPassword3,
      },
    ]);
    
    console.log(`✅ Created ${users.length} users`);
    
    
    
    console.log('\n📊 Seeding Summary:');
    console.log(`   - Users: ${users.length}`);
    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📝 Sample credentials:');
    console.log('   Email: john@example.com | Password: password123');
    console.log('   Email: jane@example.com | Password: password456');
    console.log('   Email: bob@example.com  | Password: password789');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seed();
