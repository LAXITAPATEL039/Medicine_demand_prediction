const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/pharma_db')
  .then(async () => {
    await User.updateOne(
      { email: 'laxitadhanani0@gmail.com' },
      { $set: { premiumStatus: 'basic', premiumAmount: 0 } }
    );
    console.log('Reverted laxita to basic');
    process.exit(0);
  });
