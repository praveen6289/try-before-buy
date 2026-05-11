var SizeProfile = require('../models/SizeProfile');
var responseHandler = require('../utils/responseHandler');
var sizeSuggestionService = require('../services/sizeSuggestionService');
var validator = require('../utils/validator');

function suggestSize(req, res, next) {
  var missing = validator.requireFields(req.body, [
    'heightCm',
    'weightKg',
    'productId',
    'selectedSize'
  ]);

  if (missing.length) {
    responseHandler.fail(res, 400, 'Missing required size suggestion fields', missing);
    return;
  }

  sizeSuggestionService
    .suggestSize(req.body)
    .then(function (suggestion) {
      return SizeProfile.findOneAndUpdate(
        { userId: req.user._id, productId: req.body.productId },
        {
          $set: {
            ageMonths: Number(req.body.ageMonths || 0),
            heightCm: Number(req.body.heightCm),
            weightKg: Number(req.body.weightKg),
            suggestedSize: suggestion.suggestedSize,
            fitStatus: suggestion.fitStatus,
            selectedSize: req.body.selectedSize,
            productId: req.body.productId
          }
        },
        {
          new: true,
          upsert: true
        }
      ).then(function () {
        return suggestion;
      });
    })
    .then(function (suggestion) {
      responseHandler.success(res, 200, 'Size suggestion generated successfully', suggestion);
    })
    .catch(next);
}

module.exports = {
  suggestSize: suggestSize
};
