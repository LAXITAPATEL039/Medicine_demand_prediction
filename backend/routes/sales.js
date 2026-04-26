const router = require('express').Router();
const multer = require('multer');
const { auth, requireRole } = require('../middleware/auth');
const { addSalesManual, uploadSalesCSV, getMySales, getCSVFormat } = require('../controllers/saleController');

const csvUpload = multer({ dest: 'uploads/csv_temp/' });

router.post('/manual', auth, requireRole('pharmacist'), addSalesManual);
router.post('/upload-csv', auth, requireRole('pharmacist'), csvUpload.single('csvFile'), uploadSalesCSV);
router.get('/', auth, requireRole('pharmacist'), getMySales);
router.get('/csv-format', auth, getCSVFormat);

module.exports = router;
