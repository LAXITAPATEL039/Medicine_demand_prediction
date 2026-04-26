const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/pharma_db')
  .then(async () => {
    const result = await User.updateOne(
      { role: 'admin' },
      { $set: { email: '25bmiitmscit007@gmail.com' } }
    );
    console.log(`✅ Admin email updated. Modified: ${result.modifiedCount}`);
    process.exit(0);
  })
  .catch(err => {
    console.error('Error connecting to MongoDB:', err);
    process.exit(1);
  });
