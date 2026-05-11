var express = require('express');
var uploadController = require('../controllers/uploadController');
var authMiddleware = require('../middlewares/authMiddleware');
var adminMiddleware = require('../middlewares/adminMiddleware');
var upload = require('../middlewares/uploadMiddleware');

var router = express.Router();

router.post('/person-photo', authMiddleware, upload.single('image'), uploadController.uploadPersonPhoto);
router.post(
  '/product-image',
  authMiddleware,
  adminMiddleware,
  upload.single('image'),
  uploadController.uploadProductImage
);

module.exports = router;
