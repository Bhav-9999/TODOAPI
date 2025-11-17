const sequelize = require('../config/database');
const seedUsers = require('./userSeeder');

const runSeeders = async () => {
  try {
    // Ensure database connection
    await sequelize.authenticate();
    
    // Sync models (create tables if they don't exist)
    await sequelize.sync();
    
    // Run seeders
    await seedUsers();
    
  } catch (error) {
    console.error('Seeding failed:', error.message);
  }
};

// Run seeders if this file is executed directly
if (require.main === module) {
  runSeeders().then(() => {
    console.log('Seeding process finished');
    process.exit(0);
  });
}

module.exports = runSeeders;