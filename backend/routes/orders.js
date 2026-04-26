const router = require('express').Router();
const { auth, requireRole } = require('../middleware/auth');
const { placeOrder, getMyOrders, getOrderById, cancelOrder } = require('../controllers/orderController');

router.post('/', auth, requireRole('pharmacist'), placeOrder);
router.get('/', auth, requireRole('pharmacist'), getMyOrders);
router.get('/:id', auth, requireRole('pharmacist'), getOrderById);
router.patch('/:id/cancel', auth, requireRole('pharmacist'), cancelOrder);

module.exports = router;
