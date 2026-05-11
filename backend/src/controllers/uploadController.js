var cloudinaryService = require('../services/cloudinaryService');
var responseHandler = require('../utils/responseHandler');

function uploadPersonPhoto(req, res, next) {
  if (!req.file) {
    responseHandler.fail(res, 400, 'Photo file is required');
    return;
  }

  cloudinaryService
    .uploadBuffer(req.file.buffer, {
      folder: 'try-before-buy/person-photos',
      filename: req.file.originalname,
      deliveryType: 'private'
    })
    .then(function (result) {
      var expiresAt = Math.floor(Date.now() / 1000) + Number(process.env.SIGNED_IMAGE_URL_TTL_SECONDS || 300);

      responseHandler.success(res, 201, 'Person photo uploaded successfully', {
        imageUrl: cloudinaryService.getSignedAssetUrl(result.public_id, {
          format: result.format,
          version: result.version,
          deliveryType: result.type || 'private',
          expiresAt: expiresAt
        }),
        imagePublicId: result.public_id,
        imageFormat: result.format || 'png',
        imageVersion: result.version || 1,
        expiresAt: expiresAt,
        publicId: result.public_id,
        provider: result.provider || 'cloudinary'
      });
    })
    .catch(next);
}

function uploadProductImage(req, res, next) {
  if (!req.file) {
    responseHandler.fail(res, 400, 'Product image file is required');
    return;
  }

  cloudinaryService
    .uploadBuffer(req.file.buffer, {
      folder: 'try-before-buy/product-images',
      filename: req.file.originalname
    })
    .then(function (result) {
      responseHandler.success(res, 201, 'Product image uploaded successfully', {
        imageUrl: result.secure_url,
        publicId: result.public_id,
        provider: result.provider || 'cloudinary'
      });
    })
    .catch(next);
}

module.exports = {
  uploadPersonPhoto: uploadPersonPhoto,
  uploadProductImage: uploadProductImage
};
