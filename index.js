require('dotenv').config({ silent: true });
const express = require('express');
const todoRoutes = require('./src/routes/todoRoutes');
const authRoutes = require('./src/routes/authRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const authMiddleware = require('./src/middleware/authMiddleware');
const sequelize = require('./src/config/database');

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Sequelize models
require('./src/models');

app.get('/', (req, res) => {
  res.json({ 
    message: 'Todo API is running!',
    endpoints: {
      'POST /auth/login': 'Login user',
      'GET /todos': 'Get all todos',
      'GET /todos/:id': 'Get one todo',
      'POST /todos': 'Create new todo',
      'PUT /todos/:id': 'Update todo',
      'DELETE /todos/:id': 'Delete todo',
      'GET /todos/completed': 'Get completed todos',
      'GET /todos/incomplete': 'Get incomplete todos'
    }
  });
});

app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/todos', authMiddleware, todoRoutes);

app.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connection established successfully.');
    
    // Sync database and run seeders
    await sequelize.sync();
    const runSeeders = require('./src/seeders');
    await runSeeders();
    
    console.log(`Todo API server running on http://localhost:${PORT}`);
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
});

module.exports = app;