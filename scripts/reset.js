require('dotenv').config();
const sequelize = require('../config/database');

async function reset() {
  try {
    console.log('🔄 Starting database reset...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Drop all tables and recreate them
    await sequelize.sync({ force: true });
    
    console.log('✅ Database reset successfully!');
    console.log('📊 All tables dropped and recreated:');
    console.log('   - users');
    console.log('\n💡 Run "npm run seed" to populate with sample data.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Reset failed:', error);
    process.exit(1);
  }
}

reset();
