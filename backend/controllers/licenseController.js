const License = require('../models/License');
const User = require('../models/User');
const Notification = require('../models/Notification');
const sendMail = require('../utils/mailer');

exports.submitLicense = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'License file is required (PDF/JPG/PNG, max 5MB)' });
    const pharmacist = await User.findById(req.user.id);
    const pending = await License.findOne({ pharmacistId: req.user.id, status: 'pending' });
    if (pending) return res.status(400).json({ message: 'You already have a pending license request' });

    const license = await License.create({
      pharmacistId: req.user.id, pharmacistName: pharmacist.name,
      pharmacyName: req.body.pharmacyName || pharmacist.pharmacyName,
      licenseFile: req.file.path,
    });

    // Notify + email all admins
    const admins = await User.find({ role: 'admin' });
    for (const admin of admins) {
      await Notification.create({ recipientId: admin._id, title: 'New License Request', message: `${pharmacist.name} submitted a license for review.`, type: 'license' });
      await sendMail({ to: admin.email, subject: 'New Pharmacy License Request', html: `<h2>License Request</h2><p><strong>${pharmacist.name}</strong> (${pharmacist.email}) submitted a license. Review in admin dashboard.</p>` });
    }
    await License.findByIdAndUpdate(license._id, { adminCopySent: true });
    await Notification.create({ recipientId: req.user.id, title: 'License Submitted', message: 'Your license request is pending review.', type: 'license' });
    res.status(201).json({ message: 'License submitted successfully', license });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getMyLicenses = async (req, res) => {
  try {
    const licenses = await License.find({ pharmacistId: req.user.id }).sort({ submittedAt: -1 });
    res.json(licenses);
  } catch (err) { res.status(500).json({ message: err.message }); }
};
