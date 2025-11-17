const sequelize = require('../config/database');
const { User, Todo, UserLog } = require('../models');
const runSeeders = require('../seeders');

const resetDatabase = async () => {
  try {
    console.log('Starting database reset...');
    
    // Connect to database
    await sequelize.authenticate();
    console.log('Database connected');
    
    // Drop all tables and recreate them (force: true)
    await sequelize.sync({ force: true });
    console.log('All tables dropped and recreated');
    
    // Run seeders to add fresh data
    await runSeeders();
    
    console.log('Database reset completed successfully!');
    console.log('Fresh database with initial data is ready');
    
  } catch (error) {
    console.error('Database reset failed:', error.message);
  } finally {
    // Close database connection
    await sequelize.close();
    process.exit(0);
  }
};

// Run reset if this file is executed directly
if (require.main === module) {
  resetDatabase();
}

module.exports = resetDatabase;