const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const UserLogController = require('../controllers/userLogController');
const adminAuth = require('../middleware/adminAuth');

// Admin login (same as regular login)
router.post('/login', AuthController.login);

// Protected admin routes
router.get('/logs', adminAuth, UserLogController.getAllLogs);
router.get('/logs/:userId', adminAuth, UserLogController.getUserLogs);

module.exports = router;