var Wishlist = require('../models/Wishlist');
var Product = require('../models/Product');
var responseHandler = require('../utils/responseHandler');
var validator = require('../utils/validator');

function findOrCreateWishlist(userId) {
  return Wishlist.findOne({ userId: userId }).then(function (wishlist) {
    if (wishlist) {
      return wishlist;
    }

    return Wishlist.create({
      userId: userId,
      items: []
    });
  });
}

function getWishlist(req, res, next) {
  findOrCreateWishlist(req.user._id)
    .then(function (wishlist) {
      return Wishlist.findById(wishlist._id).populate('items.productId');
    })
    .then(function (wishlist) {
      responseHandler.success(res, 200, 'Wishlist fetched successfully', wishlist);
    })
    .catch(next);
}

function toggleWishlist(req, res, next) {
  var missing = validator.requireFields(req.body, ['productId']);

  if (missing.length) {
    responseHandler.fail(res, 400, 'Product is required', missing);
    return;
  }

  Product.findById(req.body.productId)
    .then(function (product) {
      if (!product) {
        responseHandler.fail(res, 404, 'Product not found');
        return null;
      }

      return findOrCreateWishlist(req.user._id).then(function (wishlist) {
        var existingIndex = -1;

        wishlist.items.forEach(function (item, index) {
          if (String(item.productId) === String(req.body.productId)) {
            existingIndex = index;
          }
        });

        if (existingIndex !== -1) {
          wishlist.items.splice(existingIndex, 1);
        } else {
          wishlist.items.push({
            productId: req.body.productId
          });
        }

        return wishlist.save().then(function () {
          return Wishlist.findById(wishlist._id).populate('items.productId').then(function (saved) {
            return {
              wishlist: saved,
              action: existingIndex !== -1 ? 'removed' : 'added'
            };
          });
        });
      });
    })
    .then(function (payload) {
      if (!payload) {
        return;
      }

      responseHandler.success(res, 200, 'Wishlist updated successfully', payload);
    })
    .catch(next);
}

function removeFromWishlist(req, res, next) {
  findOrCreateWishlist(req.user._id)
    .then(function (wishlist) {
      wishlist.items = wishlist.items.filter(function (item) {
        return String(item.productId) !== String(req.params.productId);
      });

      return wishlist.save();
    })
    .then(function (wishlist) {
      return Wishlist.findById(wishlist._id).populate('items.productId');
    })
    .then(function (wishlist) {
      responseHandler.success(res, 200, 'Wishlist item removed successfully', wishlist);
    })
    .catch(next);
}

module.exports = {
  getWishlist: getWishlist,
  toggleWishlist: toggleWishlist,
  removeFromWishlist: removeFromWishlist
};
