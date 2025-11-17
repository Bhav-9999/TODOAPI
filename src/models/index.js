const User = require('./userModel');
const Todo = require('./todoModel');
const UserLog = require('./userLogModel');

// Define associations
User.hasMany(Todo, { foreignKey: 'user_id', as: 'todos' });
Todo.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

User.hasMany(UserLog, { foreignKey: 'user_id', as: 'logs' });
UserLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = {
  User,
  Todo,
  UserLog
};