const Sale = require('../models/Sale');
const { parseCSV, REQUIRED_COLUMNS } = require('../utils/csvParser');
const fs = require('fs');

exports.addSalesManual = async (req, res) => {
  try {
    const { date, entries } = req.body;
    if (!entries || !Array.isArray(entries) || entries.length === 0)
      return res.status(400).json({ message: 'At least one sale entry is required' });

    for (const e of entries) {
      if (!e.medicineName || !e.company) return res.status(400).json({ message: 'medicineName and company are required for each entry' });
      if (!e.quantity || e.quantity <= 0) return res.status(400).json({ message: `Invalid quantity for "${e.medicineName}": must be > 0` });
      if (e.unitPrice < 0) return res.status(400).json({ message: `Unit price cannot be negative for "${e.medicineName}"` });
      e.totalValue = e.quantity * e.unitPrice;
    }

    const totalRevenue = entries.reduce((sum, e) => sum + e.totalValue, 0);
    const sale = await Sale.create({ pharmacistId: req.user.id, date: date || new Date(), entries, source: 'manual', totalRevenue });
    res.status(201).json({ message: 'Sales recorded', sale });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.uploadSalesCSV = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'CSV file is required' });
    const { data, errors } = await parseCSV(req.file.path);
    fs.unlinkSync(req.file.path); // clean up temp file

    if (data.length === 0) return res.status(400).json({ message: 'No valid rows found', errors });

    const totalRevenue = data.reduce((sum, e) => sum + e.totalValue, 0);
    const sale = await Sale.create({ pharmacistId: req.user.id, date: data[0].date || new Date(), entries: data, source: 'csv', totalRevenue });
    res.status(201).json({ message: `${data.length} entries imported`, sale, errors });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getMySales = async (req, res) => {
  try {
    const { from, to } = req.query;
    const filter = { pharmacistId: req.user.id };
    if (from || to) filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
    res.json(await Sale.find(filter).sort({ date: -1 }));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getCSVFormat = (req, res) => {
  res.json({ requiredColumns: REQUIRED_COLUMNS, example: { medicine_name: 'Paracetamol', company: 'ABC Pharma', quantity: 100, unit_price: 5.5, date: '2026-04-25', is_our_manufacturer: false } });
};
