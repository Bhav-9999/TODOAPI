require('dotenv').config();
const pool = require('./src/config/database');
const fs = require('fs');
const path = require('path');

const resetDatabase = async () => {
  try {
    const sqlScript = fs.readFileSync(path.join(__dirname, 'src/config/reset.sql'), 'utf8');
    await pool.query(sqlScript);
    console.log('Database reset successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error resetting database:', error);
    process.exit(1);
  }
};

resetDatabase();