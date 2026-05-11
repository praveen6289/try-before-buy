var express = require('express');
var authController = require('../controllers/authController');
var authMiddleware = require('../middlewares/authMiddleware');

var router = express.Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/profile', authMiddleware, authController.getProfile);

module.exports = router;
