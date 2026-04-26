const router = require('express').Router();
const { auth, requireRole } = require('../middleware/auth');
const { getPendingUsers, updateUserStatus, getPendingMedicines, updateMedicineStatus, getGlobalSales, getAllOrders, getPremiumUsers } = require('../controllers/adminController');

router.use(auth, requireRole('admin'));

router.get('/users/pending', getPendingUsers);
router.patch('/users/:id/status', updateUserStatus);

router.get('/medicines/pending', getPendingMedicines);
router.patch('/medicines/:id/status', updateMedicineStatus);

router.get('/sales', getGlobalSales);
router.get('/orders', getAllOrders);
router.get('/premium-users', getPremiumUsers);

module.exports = router;
