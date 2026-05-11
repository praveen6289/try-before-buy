var mongoose = require('mongoose');

var productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    audience: {
      type: String,
      enum: ['kids', 'women', 'men', 'unisex'],
      default: 'kids',
      trim: true
    },
    ageGroup: {
      type: String,
      required: true,
      trim: true
    },
    sizeOptions: [
      {
        type: String,
        trim: true
      }
    ],
    color: {
      type: String,
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    mrp: {
      type: Number,
      required: true,
      min: 0
    },
    description: {
      type: String,
      required: true
    },
    fabric: {
      type: String,
      required: true,
      trim: true
    },
    gsm: {
      type: String,
      trim: true
    },
    productImageUrl: {
      type: String,
      required: true
    },
    garmentImageUrl: {
      type: String,
      required: true
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Product', productSchema);
