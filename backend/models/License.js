const mongoose = require('mongoose');

const licenseSchema = new mongoose.Schema({
  pharmacistId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pharmacistName:{ type: String },
  pharmacyName:  { type: String },
  licenseFile:   { type: String, required: true },
  status:        { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  remarks:       { type: String },
  adminCopySent: { type: Boolean, default: false },
  submittedAt:   { type: Date, default: Date.now },
  reviewedAt:    { type: Date },
});

module.exports = mongoose.model('License', licenseSchema);
