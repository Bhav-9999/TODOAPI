const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('my_learning_database', 'admin', 'Admin@123456789', {
  host: 'localhost',
  dialect: 'postgres',
  port: 5432,
  logging: false, // Set to console.log to see SQL queries
});

module.exports = sequelize;