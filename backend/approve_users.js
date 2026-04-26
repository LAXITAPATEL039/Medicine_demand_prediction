const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/pharma_db')
  .then(async () => {
    const result = await User.updateMany({}, { isApproved: true });
    console.log(`✅ Successfully approved ${result.modifiedCount} users.`);
    process.exit(0);
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1);
  });
