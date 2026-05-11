var express = require('express');
var wishlistController = require('../controllers/wishlistController');
var authMiddleware = require('../middlewares/authMiddleware');

var router = express.Router();

router.get('/', authMiddleware, wishlistController.getWishlist);
router.post('/toggle', authMiddleware, wishlistController.toggleWishlist);
router.delete('/remove/:productId', authMiddleware, wishlistController.removeFromWishlist);

module.exports = router;
