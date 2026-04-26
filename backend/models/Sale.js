const mongoose = require('mongoose');

const saleEntrySchema = new mongoose.Schema({
  medicineName:     { type: String, required: true },
  company:          { type: String, required: true },
  quantity:         { type: Number, required: true, min: 1 },
  unitPrice:        { type: Number, required: true, min: 0 },
  totalValue:       { type: Number },
  isOurManufacturer:{ type: Boolean, default: false },
});

const saleSchema = new mongoose.Schema({
  pharmacistId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date:         { type: Date, required: true },
  entries:      { type: [saleEntrySchema], required: true },
  source:       { type: String, enum: ['manual', 'csv'], default: 'manual' },
  totalRevenue: { type: Number },
  createdAt:    { type: Date, default: Date.now },
});

module.exports = mongoose.model('Sale', saleSchema);
