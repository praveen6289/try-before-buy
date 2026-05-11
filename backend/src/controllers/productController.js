var Product = require('../models/Product');
var externalProductService = require('../services/externalProductService');
var responseHandler = require('../utils/responseHandler');
var validator = require('../utils/validator');

function buildProductPayload(body) {
  return {
    name: body.name,
    category: body.category,
    audience: body.audience || 'kids',
    ageGroup: body.ageGroup,
    sizeOptions: validator.normalizeArray(body.sizeOptions),
    color: body.color,
    price: Number(body.price),
    mrp: Number(body.mrp),
    description: body.description,
    fabric: body.fabric,
    gsm: body.gsm,
    productImageUrl: body.productImageUrl,
    garmentImageUrl: body.garmentImageUrl || body.productImageUrl,
    stock: Number(body.stock || 0),
    isActive:
      typeof body.isActive === 'undefined' ? true : validator.normalizeBoolean(body.isActive)
  };
}

function getProducts(req, res, next) {
  var query = { isActive: true };

  if (req.query.category) {
    query.category = req.query.category;
  }

  if (req.query.audience) {
    query.audience = req.query.audience;
  }

  if (req.query.ageGroup) {
    query.ageGroup = req.query.ageGroup;
  }

  if (req.query.adminView === 'true' && req.user && req.user.role === 'admin') {
    query = {};
  }

  Product.find(query)
    .sort({ createdAt: -1 })
    .then(function (products) {
      responseHandler.success(res, 200, 'Products fetched successfully', products);
    })
    .catch(next);
}

function getProductById(req, res, next) {
  Product.findById(req.params.id)
    .then(function (product) {
      if (!product) {
        responseHandler.fail(res, 404, 'Product not found');
        return;
      }

      responseHandler.success(res, 200, 'Product fetched successfully', product);
    })
    .catch(next);
}

function getAdminProducts(req, res, next) {
  Product.find({})
    .sort({ createdAt: -1 })
    .then(function (products) {
      responseHandler.success(res, 200, 'Admin products fetched successfully', products);
    })
    .catch(next);
}

function createProduct(req, res, next) {
  var missing = validator.requireFields(req.body, [
    'name',
    'category',
    'audience',
    'ageGroup',
    'color',
    'price',
    'mrp',
    'description',
    'fabric',
    'productImageUrl',
    'garmentImageUrl',
    'stock'
  ]);

  if (missing.length) {
    responseHandler.fail(res, 400, 'Missing required product fields', missing);
    return;
  }

  Product.create(buildProductPayload(req.body))
    .then(function (product) {
      responseHandler.success(res, 201, 'Product created successfully', product);
    })
    .catch(next);
}

function updateProduct(req, res, next) {
  Product.findByIdAndUpdate(req.params.id, buildProductPayload(req.body), {
    new: true,
    runValidators: true
  })
    .then(function (product) {
      if (!product) {
        responseHandler.fail(res, 404, 'Product not found');
        return;
      }

      responseHandler.success(res, 200, 'Product updated successfully', product);
    })
    .catch(next);
}

function deleteProduct(req, res, next) {
  Product.findByIdAndDelete(req.params.id)
    .then(function (product) {
      if (!product) {
        responseHandler.fail(res, 404, 'Product not found');
        return;
      }

      responseHandler.success(res, 200, 'Product deleted successfully', product);
    })
    .catch(next);
}

function importExternalProducts(req, res, next) {
  externalProductService
    .importProducts({
      provider: req.body.provider || process.env.EXTERNAL_PRODUCT_PROVIDER || 'dummyjson',
      replaceExisting: req.body.replaceExisting !== false
    })
    .then(function (products) {
      responseHandler.success(res, 201, 'External products imported successfully', {
        importedCount: products.length,
        provider: req.body.provider || process.env.EXTERNAL_PRODUCT_PROVIDER || 'dummyjson',
        products: products
      });
    })
    .catch(next);
}

module.exports = {
  getProducts: getProducts,
  getAdminProducts: getAdminProducts,
  getProductById: getProductById,
  createProduct: createProduct,
  updateProduct: updateProduct,
  deleteProduct: deleteProduct,
  importExternalProducts: importExternalProducts
};
