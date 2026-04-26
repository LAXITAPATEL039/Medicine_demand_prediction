const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const { auth, requireRole } = require('../middleware/auth');
const { submitLicense, getMyLicenses } = require('../controllers/licenseController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/licenses/'),
  filename: (req, file, cb) => cb(null, `${req.user.id}_${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.jpg', '.jpeg', '.png'];
    if (!allowed.includes(path.extname(file.originalname).toLowerCase()))
      return cb(new Error('Only PDF, JPG, PNG allowed'));
    cb(null, true);
  },
});

router.post('/submit', auth, requireRole('pharmacist'), upload.single('licenseFile'), submitLicense);
router.get('/my', auth, requireRole('pharmacist'), getMyLicenses);

module.exports = router;
