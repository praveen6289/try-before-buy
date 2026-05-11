var Order = require('../models/Order');
var Product = require('../models/Product');
var TryOnRequest = require('../models/TryOnRequest');
var User = require('../models/User');
var responseHandler = require('../utils/responseHandler');

function getStats(req, res, next) {
  Promise.all([
    User.countDocuments(),
    Product.countDocuments(),
    Order.countDocuments(),
    TryOnRequest.countDocuments(),
    Order.aggregate([
      {
        $match: {
          paymentStatus: 'paid'
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' }
        }
      }
    ])
  ])
    .then(function (results) {
      responseHandler.success(res, 200, 'Admin stats fetched successfully', {
        users: results[0],
        products: results[1],
        orders: results[2],
        tryOnRequests: results[3],
        revenue: results[4].length ? results[4][0].totalRevenue : 0
      });
    })
    .catch(next);
}

function getOrders(req, res, next) {
  Order.find({})
    .sort({ createdAt: -1 })
    .populate('userId', 'name email')
    .populate('items.productId', 'name productImageUrl')
    .then(function (orders) {
      responseHandler.success(res, 200, 'Admin orders fetched successfully', orders);
    })
    .catch(next);
}

function getTryOnRequests(req, res, next) {
  TryOnRequest.find({})
    .sort({ createdAt: -1 })
    .populate('userId', 'name email')
    .populate('productId', 'name productImageUrl garmentImageUrl')
    .then(function (requests) {
      responseHandler.success(res, 200, 'Admin try-on requests fetched successfully', requests);
    })
    .catch(next);
}

module.exports = {
  getStats: getStats,
  getOrders: getOrders,
  getTryOnRequests: getTryOnRequests
};
