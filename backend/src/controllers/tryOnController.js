var Product = require('../models/Product');
var TryOnRequest = require('../models/TryOnRequest');
var cloudinaryService = require('../services/cloudinaryService');
var aiTryOnService = require('../services/aiTryOnService');
var sizeSuggestionService = require('../services/sizeSuggestionService');
var responseHandler = require('../utils/responseHandler');
var validator = require('../utils/validator');

function createTryOn(req, res, next) {
  var missing = validator.requireFields(req.body, [
    'productId',
    'heightCm',
    'weightKg',
    'selectedSize',
    'photoSubjectType'
  ]);

  if (missing.length) {
    responseHandler.fail(res, 400, 'Missing required try-on fields', missing);
    return;
  }

  if (!req.body.userPhotoPublicId && !req.body.userPhotoUrl) {
    responseHandler.fail(res, 400, 'Person photo upload reference is required');
    return;
  }

  Product.findById(req.body.productId)
    .then(function (product) {
      if (!product) {
        responseHandler.fail(res, 404, 'Product not found');
        return null;
      }

      validatePhotoSubject(product, req.body.photoSubjectType);
      sizeSuggestionService.validateMeasurements(product, {
        ageMonths: req.body.ageMonths || 0,
        heightCm: req.body.heightCm,
        weightKg: req.body.weightKg,
        selectedSize: req.body.selectedSize
      });

      var userPhotoAsset = buildUserPhotoAsset(req.body);
      var userPhotoUrl = getUserPhotoAccessUrl(userPhotoAsset, req.body.userPhotoUrl);

      return TryOnRequest.create({
        userId: req.user._id,
        productId: product._id,
        userPhotoUrl: userPhotoAsset.publicId ? '' : req.body.userPhotoUrl,
        userPhotoPublicId: userPhotoAsset.publicId,
        userPhotoFormat: userPhotoAsset.format,
        userPhotoVersion: userPhotoAsset.version,
        userPhotoDeliveryType: userPhotoAsset.deliveryType,
        dressImageUrl: product.garmentImageUrl || product.productImageUrl,
        status: 'processing',
        aiProvider: aiTryOnService.getProvider()
      }).then(function (tryOnRequest) {
        return aiTryOnService
          .generateTryOn({
            userPhotoUrl: userPhotoUrl,
            garmentImageUrl: product.garmentImageUrl || product.productImageUrl,
            productName: product.name,
            productCategory: product.category,
            productDescription: product.description
          })
          .then(function (generated) {
            return cloudinaryService
              .uploadFromUrl(generated.outputUrl, {
                folder: 'try-before-buy/generated-previews',
                deliveryType: 'private'
              })
              .then(function (uploadedPreview) {
                tryOnRequest.generatedPreviewUrl = '';
                tryOnRequest.generatedPreviewPublicId = uploadedPreview.public_id || '';
                tryOnRequest.generatedPreviewFormat = uploadedPreview.format || 'png';
                tryOnRequest.generatedPreviewVersion = uploadedPreview.version || 1;
                tryOnRequest.generatedPreviewDeliveryType = uploadedPreview.type || 'private';
                tryOnRequest.status = 'completed';
                tryOnRequest.aiProvider = generated.provider;
                return tryOnRequest.save().then(function (savedRequest) {
                  return cleanupOriginalPersonPhoto(savedRequest).then(function () {
                    return savedRequest;
                  });
                });
              });
          })
          .catch(function (error) {
            tryOnRequest.status = 'failed';
            tryOnRequest.errorMessage = error.message;
            return tryOnRequest.save().then(function () {
              throw error;
            });
          });
      });
    })
    .then(function (savedRequest) {
      if (!savedRequest) {
        return;
      }

      responseHandler.success(
        res,
        201,
        'Try-on preview generated successfully',
        serializeTryOnRequest(savedRequest)
      );
    })
    .catch(next);
}

function validatePhotoSubject(product, photoSubjectType) {
  var audience = product.audience || 'kids';
  var normalized = String(photoSubjectType || '').toLowerCase();
  var expectedType = audience === 'kids' ? 'child' : 'adult';

  if (normalized !== 'child' && normalized !== 'adult') {
    var invalidError = new Error('Please confirm whether the uploaded photo is of a child or an adult.');
    invalidError.statusCode = 400;
    throw invalidError;
  }

  if (normalized !== expectedType) {
    var mismatchError = new Error(
      'The uploaded photo type does not match this product audience. Please use a ' +
        expectedType +
        ' photo for this product. The app does not auto-detect the person from the image, so this confirmation must match the real uploaded photo.'
    );
    mismatchError.statusCode = 400;
    throw mismatchError;
  }
}

function getTryOnById(req, res, next) {
  TryOnRequest.findById(req.params.id)
    .populate('productId', 'name productImageUrl garmentImageUrl price')
    .then(function (tryOnRequest) {
      if (!tryOnRequest) {
        responseHandler.fail(res, 404, 'Try-on request not found');
        return;
      }

      if (String(tryOnRequest.userId) !== String(req.user._id) && req.user.role !== 'admin') {
        responseHandler.fail(res, 403, 'Access denied');
        return;
      }

      responseHandler.success(
        res,
        200,
        'Try-on request fetched successfully',
        serializeTryOnRequest(tryOnRequest)
      );
    })
    .catch(next);
}

function getUserTryOnHistory(req, res, next) {
  TryOnRequest.find({ userId: req.user._id })
    .populate('productId', 'name productImageUrl garmentImageUrl price')
    .sort({ createdAt: -1 })
    .then(function (history) {
      responseHandler.success(
        res,
        200,
        'Try-on history fetched successfully',
        history.map(serializeTryOnRequest)
      );
    })
    .catch(next);
}

function deleteTryOnHistoryItem(req, res, next) {
  TryOnRequest.findOne({
    _id: req.params.id,
    userId: req.user._id
  })
    .then(function (tryOnRequest) {
      if (!tryOnRequest) {
        responseHandler.fail(res, 404, 'Try-on request not found');
        return;
      }

      return cleanupStoredAssets(tryOnRequest).then(function () {
        return TryOnRequest.deleteOne({ _id: tryOnRequest._id }).then(function () {
          responseHandler.success(
            res,
            200,
            'Try-on history item deleted successfully',
            serializeTryOnRequest(tryOnRequest)
          );
        });
      });
    })
    .catch(next);
}

function buildUserPhotoAsset(body) {
  return {
    publicId: body.userPhotoPublicId || '',
    format: body.userPhotoFormat || 'png',
    version: Number(body.userPhotoVersion || 1),
    deliveryType: body.userPhotoDeliveryType || 'private'
  };
}

function getUserPhotoAccessUrl(userPhotoAsset, fallbackUrl) {
  if (!userPhotoAsset.publicId) {
    return fallbackUrl || '';
  }

  return cloudinaryService.getSignedAssetUrl(userPhotoAsset.publicId, {
    format: userPhotoAsset.format,
    version: userPhotoAsset.version,
    deliveryType: userPhotoAsset.deliveryType || 'private',
    fallbackUrl: fallbackUrl || ''
  });
}

function cleanupOriginalPersonPhoto(tryOnRequest) {
  var shouldDelete = String(process.env.DELETE_PERSON_PHOTO_AFTER_TRYON || 'true') !== 'false';

  if (!shouldDelete || !tryOnRequest.userPhotoPublicId || tryOnRequest.personPhotoDeletedAt) {
    return Promise.resolve(tryOnRequest);
  }

  return cloudinaryService
    .deleteResource(tryOnRequest.userPhotoPublicId, {
      deliveryType: tryOnRequest.userPhotoDeliveryType || 'private'
    })
    .then(function () {
      tryOnRequest.personPhotoDeletedAt = new Date();
      tryOnRequest.userPhotoUrl = '';
      return tryOnRequest.save();
    })
    .catch(function () {
      return tryOnRequest;
    });
}

function cleanupStoredAssets(tryOnRequest) {
  var tasks = [];

  if (tryOnRequest.generatedPreviewPublicId) {
    tasks.push(
      cloudinaryService.deleteResource(tryOnRequest.generatedPreviewPublicId, {
        deliveryType: tryOnRequest.generatedPreviewDeliveryType || 'private'
      })
    );
  }

  if (tryOnRequest.userPhotoPublicId && !tryOnRequest.personPhotoDeletedAt) {
    tasks.push(
      cloudinaryService.deleteResource(tryOnRequest.userPhotoPublicId, {
        deliveryType: tryOnRequest.userPhotoDeliveryType || 'private'
      })
    );
  }

  return Promise.all(tasks).catch(function () {
    return [];
  });
}

function serializeTryOnRequest(tryOnRequest) {
  var item = tryOnRequest.toObject ? tryOnRequest.toObject() : tryOnRequest;

  if (item.generatedPreviewPublicId) {
    item.generatedPreviewUrl = cloudinaryService.getSignedAssetUrl(item.generatedPreviewPublicId, {
      format: item.generatedPreviewFormat,
      version: item.generatedPreviewVersion,
      deliveryType: item.generatedPreviewDeliveryType || 'private',
      fallbackUrl: item.generatedPreviewUrl || ''
    });
  }

  if (item.userPhotoPublicId && !item.personPhotoDeletedAt) {
    item.userPhotoUrl = cloudinaryService.getSignedAssetUrl(item.userPhotoPublicId, {
      format: item.userPhotoFormat,
      version: item.userPhotoVersion,
      deliveryType: item.userPhotoDeliveryType || 'private',
      fallbackUrl: item.userPhotoUrl || ''
    });
  }

  return item;
}

module.exports = {
  createTryOn: createTryOn,
  getTryOnById: getTryOnById,
  getUserTryOnHistory: getUserTryOnHistory,
  deleteTryOnHistoryItem: deleteTryOnHistoryItem
};
