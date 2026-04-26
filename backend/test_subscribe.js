const mongoose = require('mongoose');
const User = require('./models/User');
const { subscribe } = require('./controllers/authController');
require('dotenv').config();

mongoose.connect('mongodb://localhost:27017/pharma_db')
  .then(async () => {
    const user = await User.findOne({ email: 'laxitadhanani0@gmail.com' });
    if (!user) return console.log('User not found');
    
    const req = { user: { id: user._id } };
    const res = {
      status: (code) => {
        console.log('Status:', code);
        return { json: (data) => console.log('Data:', data) };
      },
      json: (data) => console.log('Success:', data)
    };
    
    await subscribe(req, res);
    process.exit(0);
  });
