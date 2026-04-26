const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/pharma_db')
  .then(async () => {
    const users = await User.find({ role: 'pharmacist' });
    console.log("Pharmacists:");
    users.forEach(u => console.log(`- ${u.email}: ${u.premiumStatus}`));
    process.exit(0);
  });
