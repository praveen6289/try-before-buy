var crypto = require('crypto');
var razorpayConfig = require('../config/razorpay');

function createOrder(options) {
  var instance = razorpayConfig.getRazorpayInstance();

  if (!instance) {
    return Promise.resolve({
      id: 'mock_order_' + Date.now(),
      amount: options.amount,
      currency: options.currency || 'INR',
      receipt: options.receipt,
      provider: 'mock'
    });
  }

  return instance.orders.create({
    amount: options.amount,
    currency: options.currency || 'INR',
    receipt: options.receipt,
    notes: options.notes || {}
  }).then(function (order) {
    order.provider = 'razorpay';
    return order;
  });
}

function verifyPayment(payload) {
  if (!razorpayConfig.isRazorpayConfigured()) {
    return payload.isMock === true;
  }

  var expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(payload.orderId + '|' + payload.razorpayPaymentId)
    .digest('hex');

  return expectedSignature === payload.razorpaySignature;
}

function getPublicConfig() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    enabled: razorpayConfig.isRazorpayConfigured()
  };
}

module.exports = {
  createOrder: createOrder,
  verifyPayment: verifyPayment,
  getPublicConfig: getPublicConfig
};
