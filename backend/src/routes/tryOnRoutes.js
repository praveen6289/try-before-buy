var express = require('express');
var tryOnController = require('../controllers/tryOnController');
var authMiddleware = require('../middlewares/authMiddleware');

var router = express.Router();

router.post('/create', authMiddleware, tryOnController.createTryOn);
router.get('/user/history', authMiddleware, tryOnController.getUserTryOnHistory);
router.delete('/user/history/:id', authMiddleware, tryOnController.deleteTryOnHistoryItem);
router.get('/:id', authMiddleware, tryOnController.getTryOnById);

module.exports = router;
