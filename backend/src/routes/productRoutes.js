var express = require('express');
var productController = require('../controllers/productController');
var authMiddleware = require('../middlewares/authMiddleware');
var adminMiddleware = require('../middlewares/adminMiddleware');

var router = express.Router();

router.get('/', productController.getProducts);
router.get('/admin/all', authMiddleware, adminMiddleware, productController.getAdminProducts);
router.post(
  '/admin/import-external',
  authMiddleware,
  adminMiddleware,
  productController.importExternalProducts
);
router.get('/:id', productController.getProductById);
router.post('/admin', authMiddleware, adminMiddleware, productController.createProduct);
router.put('/admin/:id', authMiddleware, adminMiddleware, productController.updateProduct);
router.delete('/admin/:id', authMiddleware, adminMiddleware, productController.deleteProduct);

module.exports = router;
