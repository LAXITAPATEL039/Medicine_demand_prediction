const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  name:            { type: String, required: true, trim: true },
  genericName:     { type: String },
  manufacturer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  manufacturerName:{ type: String },
  category:        { type: String, required: true },
  stock:           { type: Number, required: true, min: 0 },
  unit:            { type: String, default: 'tablets' },
  pricePerUnit:    { type: Number, required: true, min: 0 },
  description:     { type: String },
  certificateFile: { type: String },
  isApproved:      { type: Boolean, default: false },
  ocrStatus:       { type: String, enum: ['pending', 'verified', 'fake'], default: 'pending' },
  isActive:        { type: Boolean, default: true },
  addedAt:         { type: Date, default: Date.now },
});

module.exports = mongoose.model('Medicine', medicineSchema);
