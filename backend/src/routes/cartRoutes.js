var express = require('express');
var cartController = require('../controllers/cartController');
var authMiddleware = require('../middlewares/authMiddleware');

var router = express.Router();

router.get('/', authMiddleware, cartController.getCart);
router.post('/add', authMiddleware, cartController.addToCart);
router.put('/update', authMiddleware, cartController.updateCart);
router.delete('/remove/:productId', authMiddleware, cartController.removeFromCart);

module.exports = router;
