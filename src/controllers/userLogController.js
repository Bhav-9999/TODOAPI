const { UserLog, User } = require('../models');
const { Op } = require('sequelize');

// Convert UTC to IST for display
const convertToIST = (utcDate) => {
  if (!utcDate) return null;
  const istTime = new Date(utcDate.getTime() + (5.5 * 60 * 60 * 1000)); // Add 5:30 hours
  return istTime.toISOString();
};

// Check if session expired (8 hours like JWT)
const isSessionExpired = (loginTime, logoutTime) => {
  if (logoutTime) return false; // Already logged out
  const now = new Date();
  const sessionTimeout = 8 * 60 * 60 * 1000; // 8 hours in milliseconds
  return (now - new Date(loginTime)) > sessionTimeout;
};

// Calculate session duration
const calculateDuration = (loginTime, logoutTime) => {
  // If no logout but session expired, treat as auto-logout after 8 hours
  if (!logoutTime && isSessionExpired(loginTime)) {
    return "8h 0m 0s (Token expired - Auto logout)";
  }
  
  if (!logoutTime) return "Currently active";
  
  // Calculate actual duration for manual logout
  const durationMs = new Date(logoutTime) - new Date(loginTime);
  const hours = Math.floor(durationMs / (1000 * 60 * 60));
  const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((durationMs % (1000 * 60)) / 1000);
  return `${hours}h ${minutes}m ${seconds}s (Manual logout)`;
};

// Check if session is active
const isSessionActive = (loginTime, logoutTime) => {
  if (logoutTime) return false; // Manually logged out
  return !isSessionExpired(loginTime); // Active if not expired
};

const UserLogController = {
  // Get all user logs grouped by user
  getAllLogs: async (req, res) => {
    try {
      // First get all logs, then filter out admin users
      const allLogs = await UserLog.findAll({
        include: [{
          model: User,
          as: 'user',
          attributes: ['username', 'email', 'role']
        }],
        order: [['login_time', 'DESC']]
      });
      
      // Filter out admin users
      const logs = allLogs.filter(log => log.user.role === 'user');
      
      // Get today's date for counting daily logins
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
      
      // Group logs by user
      const userGroups = {};
      
      for (const log of logs) {
        const userId = log.user_id;
        
        if (!userGroups[userId]) {
          // Count today's logins for this user
          const todayLogins = await UserLog.count({
            where: {
              user_id: userId,
              login_time: {
                [Op.gte]: startOfDay,
                [Op.lt]: endOfDay
              }
            }
          });
          
          userGroups[userId] = {
            user_id: userId,
            username: log.user.username,
            email: log.user.email,
            today_login_count: todayLogins,
            sessions: []
          };
        }
        
        userGroups[userId].sessions.push({
          login_time: convertToIST(log.login_time),
          is_active: isSessionActive(log.login_time, log.logout_time),
          session_duration: calculateDuration(log.login_time, log.logout_time)
        });
      }
      
      const users = Object.values(userGroups);
      res.json({ users });
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  },

  // Get logs for specific user
  getUserLogs: async (req, res) => {
    const { userId } = req.params;
    try {
      // First check if user exists
      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(404).json({ error: `User with ID ${userId} not found` });
      }
      
      const logs = await UserLog.findAll({
        where: { user_id: userId },
        include: [{
          model: User,
          as: 'user',
          attributes: ['username', 'email']
        }],
        order: [['login_time', 'DESC']]
      });
      
      // Get today's date for counting daily logins
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
      
      // Count today's logins for this user
      const todayLogins = await UserLog.count({
        where: {
          user_id: userId,
          login_time: {
            [Op.gte]: startOfDay,
            [Op.lt]: endOfDay
          }
        }
      });
      
      // Format response with user info and sessions
      const userInfo = logs.length > 0 ? {
        user_id: parseInt(userId),
        username: logs[0].user.username,
        email: logs[0].user.email,
        today_login_count: todayLogins,
        sessions: logs.map(log => ({
          login_time: convertToIST(log.login_time),
          is_active: isSessionActive(log.login_time, log.logout_time),
          session_duration: calculateDuration(log.login_time, log.logout_time)
        }))
      } : {
        user_id: parseInt(userId),
        username: null,
        email: null,
        today_login_count: 0,
        sessions: []
      };
      
      res.json(userInfo);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
};

module.exports = UserLogController;