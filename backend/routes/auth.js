const router = require('express').Router();
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');
const { register, login, getMe, subscribe } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/licenses/'),
  filename: (req, file, cb) => cb(null, `license_${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.post('/register', upload.single('licenseFile'), [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').isIn(['pharmacist', 'admin', 'manufacturer']).withMessage('Invalid role'),
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
], login);

router.get('/me', auth, getMe);
router.post('/subscribe', auth, subscribe);

module.exports = router;
