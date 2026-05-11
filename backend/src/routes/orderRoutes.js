var express = require('express');
var orderController = require('../controllers/orderController');
var authMiddleware = require('../middlewares/authMiddleware');

var router = express.Router();

router.post('/create-razorpay-order', authMiddleware, orderController.createRazorpayOrder);
router.post('/verify-payment', authMiddleware, orderController.verifyPayment);
router.get('/my-orders', authMiddleware, orderController.getMyOrders);

module.exports = router;
