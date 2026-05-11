var mongoose = require('mongoose');

var sizeProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    ageMonths: {
      type: Number,
      required: true
    },
    heightCm: {
      type: Number,
      required: true
    },
    weightKg: {
      type: Number,
      required: true
    },
    suggestedSize: {
      type: String,
      default: ''
    },
    fitStatus: {
      type: String,
      default: ''
    },
    selectedSize: {
      type: String,
      default: ''
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('SizeProfile', sizeProfileSchema);
