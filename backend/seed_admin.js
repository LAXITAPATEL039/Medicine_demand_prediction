const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/pharma_db')
  .then(async () => {
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      await User.create({
        name: 'Super Admin',
        email: 'admin@pharma.com',
        password: 'password123',
        role: 'admin',
        isApproved: true
      });
      console.log('✅ Default Admin created: admin@pharma.com / password123');
    } else {
      console.log('ℹ️ Admin already exists.');
    }
    process.exit(0);
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1);
  });
