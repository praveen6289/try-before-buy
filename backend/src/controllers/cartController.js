var Cart = require('../models/Cart');
var Product = require('../models/Product');
var responseHandler = require('../utils/responseHandler');
var validator = require('../utils/validator');

function findOrCreateCart(userId) {
  return Cart.findOne({ userId: userId }).then(function (cart) {
    if (cart) {
      return cart;
    }

    return Cart.create({
      userId: userId,
      items: []
    });
  });
}

function getCart(req, res, next) {
  findOrCreateCart(req.user._id)
    .then(function (cart) {
      return Cart.findById(cart._id).populate('items.productId');
    })
    .then(function (cart) {
      responseHandler.success(res, 200, 'Cart fetched successfully', cart);
    })
    .catch(next);
}

function addToCart(req, res, next) {
  var missing = validator.requireFields(req.body, ['productId', 'quantity']);

  if (missing.length) {
    responseHandler.fail(res, 400, 'Missing required cart fields', missing);
    return;
  }

  Product.findById(req.body.productId)
    .then(function (product) {
      if (!product || !product.isActive) {
        responseHandler.fail(res, 404, 'Product not found');
        return null;
      }

      if (product.stock < Number(req.body.quantity)) {
        responseHandler.fail(res, 400, 'Requested quantity exceeds stock');
        return null;
      }

      return findOrCreateCart(req.user._id).then(function (cart) {
        var existingItem = null;

        cart.items.forEach(function (item) {
          if (
            String(item.productId) === String(req.body.productId) &&
            String(item.selectedSize || '') === String(req.body.selectedSize || '')
          ) {
            existingItem = item;
          }
        });

        if (existingItem) {
          existingItem.quantity += Number(req.body.quantity);
          existingItem.previewUrl = req.body.previewUrl || existingItem.previewUrl;
        } else {
          cart.items.push({
            productId: req.body.productId,
            quantity: Number(req.body.quantity),
            selectedSize: req.body.selectedSize || '',
            previewUrl: req.body.previewUrl || ''
          });
        }

        return cart.save();
      });
    })
    .then(function (cart) {
      if (!cart) {
        return;
      }

      return Cart.findById(cart._id).populate('items.productId');
    })
    .then(function (cart) {
      if (!cart) {
        return;
      }

      responseHandler.success(res, 200, 'Product added to cart', cart);
    })
    .catch(next);
}

function updateCart(req, res, next) {
  var missing = validator.requireFields(req.body, ['productId', 'quantity']);

  if (missing.length) {
    responseHandler.fail(res, 400, 'Missing required cart fields', missing);
    return;
  }

  findOrCreateCart(req.user._id)
    .then(function (cart) {
      var updated = false;

      cart.items.forEach(function (item) {
        if (String(item.productId) === String(req.body.productId)) {
          item.quantity = Number(req.body.quantity);
          if (req.body.selectedSize) {
            item.selectedSize = req.body.selectedSize;
          }
          updated = true;
        }
      });

      if (!updated) {
        responseHandler.fail(res, 404, 'Cart item not found');
        return null;
      }

      cart.items = cart.items.filter(function (item) {
        return item.quantity > 0;
      });

      return cart.save();
    })
    .then(function (cart) {
      if (!cart) {
        return;
      }

      return Cart.findById(cart._id).populate('items.productId');
    })
    .then(function (cart) {
      if (!cart) {
        return;
      }

      responseHandler.success(res, 200, 'Cart updated successfully', cart);
    })
    .catch(next);
}

function removeFromCart(req, res, next) {
  findOrCreateCart(req.user._id)
    .then(function (cart) {
      cart.items = cart.items.filter(function (item) {
        return String(item.productId) !== String(req.params.productId);
      });

      return cart.save();
    })
    .then(function (cart) {
      return Cart.findById(cart._id).populate('items.productId');
    })
    .then(function (cart) {
      responseHandler.success(res, 200, 'Item removed from cart', cart);
    })
    .catch(next);
}

module.exports = {
  getCart: getCart,
  addToCart: addToCart,
  updateCart: updateCart,
  removeFromCart: removeFromCart
};
