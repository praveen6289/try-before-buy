var stream = require('stream');
var cloudinaryConfig = require('../config/cloudinary');

function buildMockUrl(folder, filename) {
  var label = encodeURIComponent(folder + '-' + (filename || 'image'));
  return 'https://placehold.co/900x1200/png?text=' + label;
}

function getSignedUrlTtlSeconds() {
  return Number(process.env.SIGNED_IMAGE_URL_TTL_SECONDS || 300);
}

function uploadBuffer(buffer, options) {
  options = options || {};

  if (!cloudinaryConfig.isCloudinaryConfigured()) {
    return Promise.resolve({
      secure_url: buildMockUrl(options.folder || 'mock', options.filename || 'upload'),
      public_id: 'mock-' + Date.now(),
      provider: 'mock'
    });
  }

  return new Promise(function (resolve, reject) {
    var uploadStream = cloudinaryConfig.cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'try-before-buy',
        resource_type: 'image',
        type: options.deliveryType || 'upload',
        use_filename: false,
        unique_filename: true,
        overwrite: false
      },
      function (error, result) {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      }
    );

    var passThrough = new stream.PassThrough();
    passThrough.end(buffer);
    passThrough.pipe(uploadStream);
  });
}

function uploadFromUrl(url, options) {
  options = options || {};

  if (!cloudinaryConfig.isCloudinaryConfigured()) {
    return Promise.resolve({
      secure_url: url,
      public_id: 'mock-remote-' + Date.now(),
      provider: 'mock'
    });
  }

  return cloudinaryConfig.cloudinary.uploader.upload(url, {
    folder: options.folder || 'try-before-buy/generated',
    resource_type: 'image',
    type: options.deliveryType || 'upload',
    use_filename: false,
    unique_filename: true,
    overwrite: false
  });
}

function getSignedAssetUrl(publicId, options) {
  options = options || {};

  if (!publicId) {
    return options.fallbackUrl || '';
  }

  if (!cloudinaryConfig.isCloudinaryConfigured()) {
    return options.fallbackUrl || buildMockUrl(options.folder || 'mock', publicId);
  }

  if ((options.deliveryType || 'private') === 'private') {
    return cloudinaryConfig.cloudinary.utils.private_download_url(publicId, options.format || 'png', {
      resource_type: options.resourceType || 'image',
      type: 'private',
      expires_at:
        options.expiresAt || Math.floor(Date.now() / 1000) + getSignedUrlTtlSeconds()
    });
  }

  return cloudinaryConfig.cloudinary.url(publicId, {
    secure: true,
    sign_url: true,
    resource_type: options.resourceType || 'image',
    type: options.deliveryType || 'authenticated',
    version: options.version,
    format: options.format
  });
}

function deleteResource(publicId, options) {
  options = options || {};

  if (!publicId || !cloudinaryConfig.isCloudinaryConfigured()) {
    return Promise.resolve();
  }

  return cloudinaryConfig.cloudinary.uploader.destroy(publicId, {
    resource_type: options.resourceType || 'image',
    type: options.deliveryType || 'private',
    invalidate: true
  });
}

module.exports = {
  uploadBuffer: uploadBuffer,
  uploadFromUrl: uploadFromUrl,
  getSignedAssetUrl: getSignedAssetUrl,
  deleteResource: deleteResource
};
