const { User } = require('../models');

const seedUsers = async () => {
  try {
    const users = [
      {
        username: 'admin',
        password: 'user123',
        email: 'qatest19062023@gmail.com',
        role: 'admin'
      },
      {
        username: 'user',
        password: 'user123',
        email: 'bhavking4@gmail.com',
        role: 'user'
      },
      {
        username: 'bhav',
        password: 'user123',
        email: 'bhavking5@gmail.com',
        role: 'user'
      }
    ];

    for (const userData of users) {
      const [user, created] = await User.findOrCreate({
        where: { username: userData.username },
        defaults: userData
      });
      
      if (created) {
        console.log(`${userData.role} user '${userData.username}' created`);
      }
    }
    
  } catch (error) {
    console.error('Error seeding users:', error.message);
  }
};

module.exports = seedUsers;