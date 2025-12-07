require('dotenv').config();
const sequelize = require('../config/database');
const User = require('../models/usersModel');

async function migrate() {
  try {
    console.log('🔄 Starting database migration...');
    
    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');
    
    // Sync all models with database
    // force: false means it won't drop existing tables
    // alter: true means it will alter tables to match models
    await sequelize.sync({ alter: true });
    
    console.log('✅ All models were synchronized successfully.');
    console.log('📊 Tables created/updated:');
    console.log('   - users');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

migrate();
