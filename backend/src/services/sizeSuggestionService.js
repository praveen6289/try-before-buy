var Product = require('../models/Product');

var kidsChart = [
  { label: '0-6M', minAge: 0, maxAge: 6, minHeight: 55, maxHeight: 68, minWeight: 3, maxWeight: 8 },
  { label: '6-12M', minAge: 6, maxAge: 12, minHeight: 68, maxHeight: 76, minWeight: 7, maxWeight: 10 },
  { label: '12-18M', minAge: 12, maxAge: 18, minHeight: 76, maxHeight: 84, minWeight: 9, maxWeight: 12 },
  { label: '18-24M', minAge: 18, maxAge: 24, minHeight: 84, maxHeight: 92, minWeight: 11, maxWeight: 14 },
  { label: '2-3Y', minAge: 24, maxAge: 36, minHeight: 92, maxHeight: 100, minWeight: 13, maxWeight: 16 },
  { label: '3-4Y', minAge: 36, maxAge: 48, minHeight: 100, maxHeight: 108, minWeight: 15, maxWeight: 18 },
  { label: '4-5Y', minAge: 48, maxAge: 60, minHeight: 108, maxHeight: 116, minWeight: 17, maxWeight: 21 },
  { label: '5-6Y', minAge: 60, maxAge: 72, minHeight: 116, maxHeight: 124, minWeight: 20, maxWeight: 25 },
  { label: '7-8Y', minAge: 72, maxAge: 96, minHeight: 124, maxHeight: 134, minWeight: 24, maxWeight: 31 },
  { label: '9-10Y', minAge: 96, maxAge: 120, minHeight: 134, maxHeight: 144, minWeight: 30, maxWeight: 38 }
];

var womenChart = [
  { label: 'XS', minHeight: 145, maxHeight: 158, minWeight: 40, maxWeight: 50 },
  { label: 'S', minHeight: 150, maxHeight: 164, minWeight: 48, maxWeight: 58 },
  { label: 'M', minHeight: 155, maxHeight: 170, minWeight: 56, maxWeight: 66 },
  { label: 'L', minHeight: 158, maxHeight: 174, minWeight: 64, maxWeight: 76 },
  { label: 'XL', minHeight: 160, maxHeight: 178, minWeight: 74, maxWeight: 88 }
];

var menChart = [
  { label: 'S', minHeight: 160, maxHeight: 172, minWeight: 52, maxWeight: 64 },
  { label: 'M', minHeight: 166, maxHeight: 178, minWeight: 62, maxWeight: 76 },
  { label: 'L', minHeight: 170, maxHeight: 184, minWeight: 74, maxWeight: 88 },
  { label: 'XL', minHeight: 174, maxHeight: 190, minWeight: 86, maxWeight: 102 },
  { label: 'XXL', minHeight: 176, maxHeight: 194, minWeight: 98, maxWeight: 116 }
];

var unisexChart = menChart;

var audienceThresholds = {
  kids: {
    minAge: 0,
    maxAge: 144,
    minHeight: 45,
    maxHeight: 155,
    minWeight: 2,
    maxWeight: 50
  },
  women: {
    minHeight: 135,
    maxHeight: 195,
    minWeight: 30,
    maxWeight: 140
  },
  men: {
    minHeight: 145,
    maxHeight: 210,
    minWeight: 35,
    maxWeight: 180
  },
  unisex: {
    minHeight: 135,
    maxHeight: 210,
    minWeight: 30,
    maxWeight: 180
  }
};

function getChartForAudience(audience) {
  if (audience === 'women') {
    return womenChart;
  }

  if (audience === 'men') {
    return menChart;
  }

  if (audience === 'unisex') {
    return unisexChart;
  }

  return kidsChart;
}

function findSuggestedSize(chart, ageMonths, heightCm, weightKg, audience) {
  var matches = chart.filter(function (entry) {
    if (audience === 'kids') {
      return (
        ageMonths >= entry.minAge &&
        ageMonths <= entry.maxAge &&
        heightCm >= entry.minHeight &&
        heightCm <= entry.maxHeight &&
        weightKg >= entry.minWeight &&
        weightKg <= entry.maxWeight
      );
    }

    return (
      heightCm >= entry.minHeight &&
      heightCm <= entry.maxHeight &&
      weightKg >= entry.minWeight &&
      weightKg <= entry.maxWeight
    );
  });

  if (matches.length) {
    return matches[0].label;
  }

  var sorted = chart.slice().sort(function (a, b) {
    var distanceA = Math.abs(heightCm - (a.minHeight + a.maxHeight) / 2) +
      Math.abs(weightKg - (a.minWeight + a.maxWeight) / 2);
    var distanceB = Math.abs(heightCm - (b.minHeight + b.maxHeight) / 2) +
      Math.abs(weightKg - (b.minWeight + b.maxWeight) / 2);

    if (audience === 'kids') {
      distanceA += Math.abs(ageMonths - (a.minAge + a.maxAge) / 2);
      distanceB += Math.abs(ageMonths - (b.minAge + b.maxAge) / 2);
    }

    return distanceA - distanceB;
  });

  return sorted[0].label;
}

function getIndexForSize(chart, size) {
  var index = -1;

  chart.forEach(function (entry, currentIndex) {
    if (entry.label === size) {
      index = currentIndex;
    }
  });

  return index;
}

function getFitStatus(chart, suggestedSize, selectedSize) {
  if (!selectedSize || selectedSize === suggestedSize) {
    return 'Perfect Fit';
  }

  var suggestedIndex = getIndexForSize(chart, suggestedSize);
  var selectedIndex = getIndexForSize(chart, selectedSize);

  if (selectedIndex === -1 || suggestedIndex === -1) {
    return 'Perfect Fit';
  }

  if (selectedIndex < suggestedIndex) {
    return 'Too Tight';
  }

  return 'Loose';
}

function getMessage(fitStatus, suggestedSize) {
  if (fitStatus === 'Too Tight') {
    return 'The selected size may feel snug. We recommend moving up to ' + suggestedSize + '.';
  }

  if (fitStatus === 'Loose') {
    return 'The selected size may look roomy. ' + suggestedSize + ' should give a neater fit.';
  }

  return 'The selected size looks balanced for comfort and movement.';
}

function createValidationError(message) {
  var error = new Error(message);
  error.statusCode = 400;
  return error;
}

function validateSelectedSize(product, selectedSize) {
  var sizeOptions = product.sizeOptions || [];

  if (!selectedSize) {
    throw createValidationError('Please select a size before continuing.');
  }

  if (sizeOptions.indexOf(selectedSize) === -1) {
    throw createValidationError('Selected size is not available for this product.');
  }
}

function validateMeasurements(product, input) {
  var audience = product.audience || 'kids';
  var thresholds = audienceThresholds[audience] || audienceThresholds.kids;
  var ageMonths = Number(input.ageMonths || 0);
  var heightCm = Number(input.heightCm);
  var weightKg = Number(input.weightKg);

  if (!heightCm || !weightKg) {
    throw createValidationError('Height and weight are required.');
  }

  if (heightCm <= 0 || weightKg <= 0) {
    throw createValidationError('Height and weight must be valid positive numbers.');
  }

  if (audience === 'kids') {
    if (!input.ageMonths && input.ageMonths !== 0) {
      throw createValidationError('Age in months is required for kidswear validation.');
    }

    if (ageMonths < thresholds.minAge || ageMonths > thresholds.maxAge) {
      throw createValidationError('The age entered does not match the supported kids range for this style.');
    }

    if (heightCm < thresholds.minHeight || heightCm > thresholds.maxHeight) {
      throw createValidationError('The height entered does not match the supported kids range for this style.');
    }

    if (weightKg < thresholds.minWeight || weightKg > thresholds.maxWeight) {
      throw createValidationError('The weight entered does not match the supported kids range for this style.');
    }
  } else {
    if (heightCm < thresholds.minHeight || heightCm > thresholds.maxHeight) {
      throw createValidationError(
        'The height entered does not fit the supported ' + audience + ' size range for this product.'
      );
    }

    if (weightKg < thresholds.minWeight || weightKg > thresholds.maxWeight) {
      throw createValidationError(
        'The weight entered does not fit the supported ' + audience + ' size range for this product.'
      );
    }
  }

  validateSelectedSize(product, input.selectedSize);

  return {
    audience: audience,
    ageMonths: ageMonths,
    heightCm: heightCm,
    weightKg: weightKg
  };
}

function suggestSize(input) {
  return Product.findById(input.productId).then(function (product) {
    if (!product) {
      var error = new Error('Product not found');
      error.statusCode = 404;
      throw error;
    }

    var validated = validateMeasurements(product, input);
    var audience = validated.audience;
    var chart = getChartForAudience(audience);
    var suggestedSize = findSuggestedSize(
      chart,
      validated.ageMonths,
      validated.heightCm,
      validated.weightKg,
      audience
    );
    var fitStatus = getFitStatus(chart, suggestedSize, input.selectedSize);

    return {
      productId: product._id,
      audience: audience,
      selectedSize: input.selectedSize || suggestedSize,
      suggestedSize: suggestedSize,
      fitStatus: fitStatus,
      message: getMessage(fitStatus, suggestedSize)
    };
  });
}

module.exports = {
  suggestSize: suggestSize,
  validateMeasurements: validateMeasurements
};
