const Medicine = require('../models/Medicine');
const User = require('../models/User');
const Notification = require('../models/Notification');

exports.getAllMedicines = async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
    res.json(await Medicine.find(filter).sort({ name: 1 }));
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getMedicineById = async (req, res) => {
  try {
    const m = await Medicine.findById(req.params.id);
    if (!m) return res.status(404).json({ message: 'Medicine not found' });
    res.json(m);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.addMedicine = async (req, res) => {
  try {
    const mfr = await User.findById(req.user.id);
    const medicine = await Medicine.create({ ...req.body, manufacturer: req.user.id, manufacturerName: mfr.name });
    const pharmacists = await User.find({ role: 'pharmacist' });
    for (const p of pharmacists)
      await Notification.create({ recipientId: p._id, title: 'New Medicine Available', message: `${medicine.name} by ${mfr.name} is now available.`, type: 'medicine' });
    res.status(201).json({ message: 'Medicine added', medicine });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.updateStock = async (req, res) => {
  try {
    const medicine = await Medicine.findByIdAndUpdate(req.params.id, { stock: req.body.stock }, { new: true });
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    res.json(medicine);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
