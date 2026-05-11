var Cart = require('../models/Cart');
var Order = require('../models/Order');
var Product = require('../models/Product');
var responseHandler = require('../utils/responseHandler');
var razorpayService = require('../services/razorpayService');
var validator = require('../utils/validator');

function calculateTotals(cart) {
  var subtotal = 0;
  var items = [];

  cart.items.forEach(function (item) {
    if (!item.productId) {
      return;
    }

    var lineTotal = Number(item.productId.price) * Number(item.quantity);
    subtotal += lineTotal;

    items.push({
      productId: item.productId._id,
      name: item.productId.name,
      price: item.productId.price,
      quantity: item.quantity,
      selectedSize: item.selectedSize || '',
      productImageUrl: item.productId.productImageUrl,
      previewUrl: item.previewUrl || ''
    });
  });

  return {
    subtotal: subtotal,
    discount: 0,
    totalAmount: subtotal,
    items: items
  };
}

function createRazorpayOrder(req, res, next) {
  var requiredShippingFields = ['fullName', 'phone', 'line1', 'city', 'state', 'postalCode', 'country'];
  var shippingAddress = req.body.shippingAddress || {};
  var missingShipping = validator.requireFields(shippingAddress, requiredShippingFields);

  if (missingShipping.length) {
    responseHandler.fail(res, 400, 'Missing shipping address fields', missingShipping);
    return;
  }

  Cart.findOne({ userId: req.user._id }).populate('items.productId')
    .then(function (cart) {
      if (!cart || !cart.items.length) {
        responseHandler.fail(res, 400, 'Cart is empty');
        return null;
      }

      var hasUnavailableProduct = false;

      cart.items.forEach(function (item) {
        if (!item.productId || item.productId.stock < item.quantity) {
          hasUnavailableProduct = true;
        }
      });

      if (hasUnavailableProduct) {
        responseHandler.fail(res, 400, 'One or more cart items are out of stock');
        return null;
      }

      var totals = calculateTotals(cart);

      return razorpayService
        .createOrder({
          amount: Math.round(totals.totalAmount * 100),
          currency: 'INR',
          receipt: 'receipt_' + Date.now(),
          notes: {
            userId: String(req.user._id)
          }
        })
        .then(function (paymentOrder) {
          return Order.create({
            userId: req.user._id,
            items: totals.items,
            shippingAddress: shippingAddress,
            subtotal: totals.subtotal,
            discount: totals.discount,
            totalAmount: totals.totalAmount,
            currency: 'INR',
            paymentProvider: paymentOrder.provider || 'razorpay',
            paymentStatus: 'created',
            orderStatus: 'pending',
            razorpayOrderId: paymentOrder.id
          }).then(function (order) {
            return {
              order: order,
              paymentOrder: paymentOrder
            };
          });
        });
    })
    .then(function (payload) {
      if (!payload) {
        return;
      }

      responseHandler.success(res, 201, 'Payment order created successfully', {
        backendOrderId: payload.order._id,
        razorpayOrderId: payload.paymentOrder.id,
        amount: payload.paymentOrder.amount,
        currency: payload.paymentOrder.currency,
        provider: payload.paymentOrder.provider || 'razorpay',
        razorpayKeyId: razorpayService.getPublicConfig().keyId,
        paymentEnabled: razorpayService.getPublicConfig().enabled
      });
    })
    .catch(next);
}

function verifyPayment(req, res, next) {
  var missing = validator.requireFields(req.body, ['backendOrderId', 'razorpayOrderId']);

  if (missing.length) {
    responseHandler.fail(res, 400, 'Missing payment verification fields', missing);
    return;
  }

  Order.findOne({
    _id: req.body.backendOrderId,
    userId: req.user._id
  })
    .then(function (order) {
      if (!order) {
        responseHandler.fail(res, 404, 'Order not found');
        return null;
      }

      if (String(order.razorpayOrderId) !== String(req.body.razorpayOrderId)) {
        responseHandler.fail(res, 400, 'Order reference mismatch');
        return null;
      }

      var isPaymentValid = razorpayService.verifyPayment({
        orderId: order.razorpayOrderId,
        razorpayPaymentId: req.body.razorpayPaymentId || '',
        razorpaySignature: req.body.razorpaySignature || '',
        isMock: req.body.isMock === true
      });

      if (!isPaymentValid) {
        order.paymentStatus = 'failed';
        return order.save().then(function () {
          responseHandler.fail(res, 400, 'Payment verification failed');
          return null;
        });
      }

      order.paymentStatus = 'paid';
      order.orderStatus = 'confirmed';
      order.razorpayPaymentId = req.body.razorpayPaymentId || 'mock_payment_' + Date.now();
      order.razorpaySignature = req.body.razorpaySignature || 'mock_signature';

      return order.save().then(function (savedOrder) {
        var stockUpdates = savedOrder.items.map(function (item) {
          return Product.findById(item.productId).then(function (product) {
            if (!product) {
              return null;
            }

            product.stock = Math.max(0, product.stock - item.quantity);
            return product.save();
          });
        });

        return Promise.all(stockUpdates).then(function () {
          return Cart.findOneAndUpdate(
            { userId: req.user._id },
            { $set: { items: [] } },
            { new: true }
          ).then(function () {
            return savedOrder;
          });
        });
      });
    })
    .then(function (order) {
      if (!order) {
        return;
      }

      responseHandler.success(res, 200, 'Payment verified successfully', order);
    })
    .catch(next);
}

function getMyOrders(req, res, next) {
  Order.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .populate('items.productId', 'name productImageUrl')
    .then(function (orders) {
      responseHandler.success(res, 200, 'Orders fetched successfully', orders);
    })
    .catch(next);
}

module.exports = {
  createRazorpayOrder: createRazorpayOrder,
  verifyPayment: verifyPayment,
  getMyOrders: getMyOrders
};
