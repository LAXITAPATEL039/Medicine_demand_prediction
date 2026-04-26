const User = require('../models/User');
const Medicine = require('../models/Medicine');
const Order = require('../models/Order');
const Sale = require('../models/Sale');
const Notification = require('../models/Notification');

exports.getPendingUsers = async (req, res) => {
  try {
    const users = await User.find({ isApproved: false, role: { $ne: 'admin' } }).select('-password');
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.updateUserStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    const isApproved = status === 'approved';
    const user = await User.findByIdAndUpdate(req.params.id, { isApproved }, { new: true });
    
    await Notification.create({ recipientId: user._id, title: 'Account Status Updated', message: `Your account has been ${status} by the admin.`, type: 'system' });
    
    res.json({ message: `User ${status}`, user });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getPendingMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({ isApproved: false }).populate('manufacturer', 'name pharmacyName');
    res.json(medicines);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.updateMedicineStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    const isApproved = status === 'approved';
    const ocrStatus = isApproved ? 'verified' : 'fake'; // Simulate OCR result
    
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, { isApproved, ocrStatus }, { new: true });
    
    await Notification.create({ recipientId: medicine.manufacturer, title: 'Medicine Status Updated', message: `Your medicine "${medicine.name}" was ${status}. OCR Status: ${ocrStatus}`, type: 'medicine' });
    
    res.json({ message: `Medicine ${status}`, medicine });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getGlobalSales = async (req, res) => {
  try {
    const sales = await Sale.find().populate('pharmacistId', 'name pharmacyName role').sort({ date: -1 });
    res.json(sales);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('pharmacistId', 'name pharmacyName').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getPremiumUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: 'admin' } }).select('name email role premiumStatus premiumAmount pharmacyName');
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
