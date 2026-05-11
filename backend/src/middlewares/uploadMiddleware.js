var multer = require('multer');

var storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  var allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

  if (allowedMimeTypes.indexOf(file.mimetype) === -1) {
    cb(new Error('Only JPEG, PNG, and WEBP files are allowed'));
    return;
  }

  cb(null, true);
}

var upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: fileFilter
});

module.exports = upload;
