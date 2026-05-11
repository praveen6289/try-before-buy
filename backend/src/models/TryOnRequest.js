var mongoose = require('mongoose');

var tryOnRequestSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    userPhotoUrl: {
      type: String,
      default: ''
    },
    userPhotoPublicId: {
      type: String,
      default: ''
    },
    userPhotoFormat: {
      type: String,
      default: 'png'
    },
    userPhotoVersion: {
      type: Number,
      default: 1
    },
    userPhotoDeliveryType: {
      type: String,
      default: 'private'
    },
    personPhotoDeletedAt: {
      type: Date,
      default: null
    },
    dressImageUrl: {
      type: String,
      required: true
    },
    generatedPreviewUrl: {
      type: String,
      default: ''
    },
    generatedPreviewPublicId: {
      type: String,
      default: ''
    },
    generatedPreviewFormat: {
      type: String,
      default: 'png'
    },
    generatedPreviewVersion: {
      type: Number,
      default: 1
    },
    generatedPreviewDeliveryType: {
      type: String,
      default: 'private'
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending'
    },
    aiProvider: {
      type: String,
      default: 'mock'
    },
    errorMessage: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('TryOnRequest', tryOnRequestSchema);
