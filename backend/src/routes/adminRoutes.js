var express = require('express');
var adminController = require('../controllers/adminController');
var authMiddleware = require('../middlewares/authMiddleware');
var adminMiddleware = require('../middlewares/adminMiddleware');

var router = express.Router();

router.get('/stats', authMiddleware, adminMiddleware, adminController.getStats);
router.get('/orders', authMiddleware, adminMiddleware, adminController.getOrders);
router.get('/tryon-requests', authMiddleware, adminMiddleware, adminController.getTryOnRequests);

module.exports = router;
