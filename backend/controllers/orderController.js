const Order = require('../models/Order');
const Medicine = require('../models/Medicine');
const User = require('../models/User');
const Notification = require('../models/Notification');
const sendMail = require('../utils/mailer');

exports.placeOrder = async (req, res) => {
  try {
    const { items, paymentMethod, notes } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0)
      return res.status(400).json({ message: 'Order must contain at least one item' });

    let totalAmount = 0;
    const resolvedItems = [];

    for (const item of items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty <= 0)
        return res.status(400).json({ message: `Quantity must be a positive whole number (got: ${item.quantity})` });

      const med = await Medicine.findById(item.medicineId);
      if (!med) return res.status(404).json({ message: `Medicine not found: ${item.medicineId}` });
      if (med.stock < qty) return res.status(400).json({ message: `Insufficient stock for ${med.name}. Available: ${med.stock}` });

      const subtotal = med.pricePerUnit * qty;
      totalAmount += subtotal;
      resolvedItems.push({ medicineId: med._id, medicineName: med.name, quantity: qty, pricePerUnit: med.pricePerUnit, subtotal });
    }

    const pharmacist = await User.findById(req.user.id);
    const order = await Order.create({ pharmacistId: req.user.id, pharmacistName: pharmacist.name, items: resolvedItems, totalAmount, paymentMethod: paymentMethod || 'cod', notes });

    // Deduct stock
    for (const item of resolvedItems)
      await Medicine.findByIdAndUpdate(item.medicineId, { $inc: { stock: -item.quantity } });

    // Notify admins & manufacturers
    const recipients = await User.find({ role: { $in: ['admin', 'manufacturer'] } });
    for (const r of recipients) {
      await Notification.create({ recipientId: r._id, title: 'New Order Received', message: `${pharmacist.name} placed an order of ₹${totalAmount.toFixed(2)}.`, type: 'order' });
      await sendMail({ to: r.email, subject: 'New Medicine Order', html: `<h2>New Order</h2><p><strong>${pharmacist.name}</strong> placed an order worth <strong>₹${totalAmount.toFixed(2)}</strong>. Order ID: ${order._id}</p>` });
    }

    await Notification.create({ recipientId: req.user.id, title: 'Order Placed', message: `Order #${order._id.toString().slice(-6).toUpperCase()} for ₹${totalAmount.toFixed(2)} placed successfully.`, type: 'order' });
    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getMyOrders = async (req, res) => {
  try {
    res.json(await Order.find({ pharmacistId: req.user.id }).sort({ createdAt: -1 }));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, pharmacistId: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, pharmacistId: req.user.id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!['pending'].includes(order.status)) return res.status(400).json({ message: 'Only pending orders can be cancelled' });
    // Restore stock
    for (const item of order.items)
      await Medicine.findByIdAndUpdate(item.medicineId, { $inc: { stock: item.quantity } });
    await Order.findByIdAndUpdate(order._id, { status: 'cancelled' });
    res.json({ message: 'Order cancelled' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
