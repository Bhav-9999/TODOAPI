const express = require('express');
const todoRoutes = require('./routes/todoRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const sequelize = require('./config/database');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Initialize Sequelize models
require('./models');

// Test database connection
sequelize.authenticate()
  .then(() => {
    console.log('Database connection established successfully.');
  })
  .catch(err => {
    console.error('Unable to connect to the database:', err);
  });

app.get('/', (req, res) => {
  res.json({
    name: 'TodoAPI',
    version: '1.0.0',
    description: 'A secure Todo API with user authentication and admin monitoring',
    endpoints: {
      auth: {
        login: 'POST /auth/login',
        logout: 'POST /auth/logout',
        requestReset: 'POST /auth/request-reset',
        resetPassword: 'POST /auth/reset-password'
      },
      todos: {
        getAll: 'GET /todos',
        getById: 'GET /todos/:id',
        create: 'POST /todos',
        update: 'PUT /todos/:id',
        delete: 'DELETE /todos/:id'
      },
      admin: {
        login: 'POST /admin/login',
        getAllLogs: 'GET /admin/logs',
        getUserLogs: 'GET /admin/logs/:userId'
      }
    },
    features: ['JWT Authentication', 'User Session Tracking', 'Admin Monitoring', 'Email Password Reset']
  });
});

app.use('/auth', authRoutes);
app.use('/todos', todoRoutes);
app.use('/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    requestedUrl: req.url
  });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    error: err.message
  });
});

module.exports = app;