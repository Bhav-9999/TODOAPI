const pool = require('./database');
const fs = require('fs');
const path = require('path');

const initializeDatabase = async () => {
  try {
    const sqlScript = fs.readFileSync(path.join(__dirname, 'init.sql'), 'utf8');
    await pool.query(sqlScript);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
};

module.exports = initializeDatabase;