const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  medicineId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine' },
  medicineName:{ type: String },
  quantity:    { type: Number, required: true, min: 1 },
  pricePerUnit:{ type: Number, required: true },
  subtotal:    { type: Number, required: true },
});

const orderSchema = new mongoose.Schema({
  pharmacistId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pharmacistName:{ type: String },
  items:         { type: [orderItemSchema], required: true },
  totalAmount:   { type: Number, required: true },
  status:        { type: String, enum: ['pending','approved','shipped','delivered','cancelled'], default: 'pending' },
  paymentStatus: { type: String, enum: ['unpaid','paid','refunded'], default: 'unpaid' },
  paymentMethod: { type: String, enum: ['razorpay','cod','bank_transfer'], default: 'cod' },
  paymentId:     { type: String },
  notes:         { type: String },
  createdAt:     { type: Date, default: Date.now },
  updatedAt:     { type: Date, default: Date.now },
});

module.exports = mongoose.model('Order', orderSchema);
