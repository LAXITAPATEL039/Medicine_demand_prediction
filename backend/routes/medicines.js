const router = require('express').Router();
const { auth, requireRole } = require('../middleware/auth');
const { getAllMedicines, getMedicineById, addMedicine, updateStock } = require('../controllers/medicineController');

router.get('/', auth, getAllMedicines);
router.get('/:id', auth, getMedicineById);
router.post('/', auth, requireRole('manufacturer', 'admin'), addMedicine);
router.patch('/:id/stock', auth, requireRole('manufacturer', 'admin'), updateStock);

module.exports = router;
