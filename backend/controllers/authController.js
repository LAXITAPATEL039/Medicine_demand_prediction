const { validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Notification = require('../models/Notification');
const sendMail = require('../utils/mailer');

const token = (user) => jwt.sign({ id: user._id, role: user.role, email: user.email, name: user.name }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { name, email, password, role, pharmacyName, phone } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email already registered' });
    
    let licenseFile = null;
    if (role !== 'admin') {
      if (!req.file) return res.status(400).json({ message: 'License file is required for registration' });
      licenseFile = req.file.path;
    }

    const isApproved = role === 'admin';
    const user = await User.create({ name, email, password, role, pharmacyName, phone, licenseFile, isApproved });
    
    if (!isApproved) {
      // Notify admins
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await Notification.create({ recipientId: admin._id, title: 'New Registration', message: `${name} registered as ${role}. Please review their license.`, type: 'system' });
        // Optional: send email to admin
      }
    }
    
    await Notification.create({ recipientId: user._id, title: 'Welcome to PharmaApp!', message: `Hello ${name}, your account was created. ${!isApproved ? 'Await admin approval.' : ''}`, type: 'system' });
    
    res.status(201).json({ token: token(user), user: { id: user._id, name, email, role, isApproved: user.isApproved, pharmacyName } });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) return res.status(400).json({ message: 'Invalid credentials' });
    res.json({ token: token(user), user: { id: user._id, name: user.name, email, role: user.role, isApproved: user.isApproved, pharmacyName: user.pharmacyName } });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.subscribe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.premiumStatus === 'premium') return res.status(400).json({ message: 'Already subscribed' });

    const amount = user.role === 'manufacturer' ? 500 : 400;
    
    user.premiumStatus = 'premium';
    user.premiumAmount = amount;
    await user.save();

    await Notification.create({ recipientId: user._id, title: 'Premium Activated', message: `Thank you for subscribing! Your ₹${amount}/month plan is now active.`, type: 'system' });

    res.json({ message: 'Subscription successful', user: { id: user._id, name: user.name, email: user.email, role: user.role, isApproved: user.isApproved, premiumStatus: user.premiumStatus } });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
