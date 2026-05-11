var express = require('express');
var sizeController = require('../controllers/sizeController');
var authMiddleware = require('../middlewares/authMiddleware');

var router = express.Router();

router.post('/suggest', authMiddleware, sizeController.suggestSize);

module.exports = router;
