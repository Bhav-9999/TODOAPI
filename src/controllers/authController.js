const jwt = require('jsonwebtoken');
const { User, UserLog } = require('../models');
const { Op } = require('sequelize');
const EmailService = require('../services/emailService');

const JWT_SECRET = process.env.JWT_SECRET || 'we-dev-key';

const AuthController = {
  login: async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    try {
      const user = await User.findOne({
        where: {
          [Op.or]: [
            { email: username },
            { username: username }
          ]
        }
      });

      if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      // Auto-logout any active sessions for this user
      await UserLog.update(
        { logout_time: new Date() },
        { 
          where: { 
            user_id: user.id,
            logout_time: null // Only update sessions that haven't been logged out
          }
        }
      );

      // Create new login log entry
      const loginLog = await UserLog.create({
        user_id: user.id,
        login_time: new Date()
      });

      const token = jwt.sign({ userId: user.id, logId: loginLog.id }, JWT_SECRET, { expiresIn: '8h' });
      res.json({ message: 'Login successful', token });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Request password reset - sends 4-digit code to email
requestPasswordReset: async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(404).json({ error: 'User with this email not found' });
    }

    // Generate 4-digit code
    const resetCode = Math.floor(1000 + Math.random() * 9000).toString();
    const resetCodeExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save code to database
    await user.update({
      resetCode,
      resetCodeExpiry
    });

    // Send email with reset code
    const emailSent = await EmailService.sendResetCode(email, resetCode);
    
    if (emailSent) {
      res.json({ message: 'Reset code sent to your email' });
    } else {
      res.json({ 
        message: 'Reset code generated but email failed to send',
        resetCode // For testing when email fails
      });
    }

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
},

// Reset password using 4-digit code
resetPassword: async (req, res) => {
  const { email, resetCode, newPassword } = req.body;

  if (!email || !resetCode || !newPassword) {
    return res.status(400).json({ error: 'Email, reset code, and new password are required' });
  }

  try {
    const user = await User.findOne({ where: { email } });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if code is valid and not expired
    if (user.resetCode !== resetCode || new Date() > user.resetCodeExpiry) {
      return res.status(400).json({ error: 'Invalid or expired reset code' });
    }

    // Update password and clear reset code
    await user.update({
      password: newPassword,
      resetCode: null,
      resetCodeExpiry: null
    });

    res.json({ message: 'Password reset successful' });

  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
},

// Logout - update logout time
logout: async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const { logId } = decoded;

    if (logId) {
      const result = await UserLog.update(
        { logout_time: new Date() },
        { where: { id: logId, logout_time: null } }
      );
      
      if (result[0] === 0) {
        return res.status(400).json({ error: 'Session already logged out or not found' });
      }
    } else {
      return res.status(400).json({ error: 'Invalid token - no session ID found' });
    }

    res.json({ message: 'Logout successful' });
  } catch (error) {
    console.error('Logout error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    res.status(500).json({ error: 'Internal server error', details: error.message });
  }
}

};

module.exports = AuthController;
