function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').toLowerCase());
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function toNumber(value) {
  if (value === null || typeof value === 'undefined' || value === '') {
    return null;
  }

  var parsed = Number(value);
  return isNaN(parsed) ? null : parsed;
}

function requireFields(body, fields) {
  var missing = [];

  fields.forEach(function (field) {
    if (
      typeof body[field] === 'undefined' ||
      body[field] === null ||
      body[field] === ''
    ) {
      missing.push(field);
    }
  });

  return missing;
}

function normalizeArray(value) {
  if (Object.prototype.toString.call(value) === '[object Array]') {
    return value;
  }

  if (typeof value === 'string' && value.trim()) {
    return value.split(',').map(function (item) {
      return item.trim();
    });
  }

  return [];
}

function normalizeBoolean(value) {
  if (typeof value === 'boolean') {
    return value;
  }

  return String(value) === 'true';
}

module.exports = {
  isEmail: isEmail,
  isNonEmptyString: isNonEmptyString,
  toNumber: toNumber,
  requireFields: requireFields,
  normalizeArray: normalizeArray,
  normalizeBoolean: normalizeBoolean
};
