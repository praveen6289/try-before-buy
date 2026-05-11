function success(res, statusCode, message, data) {
  res.status(statusCode).json({
    success: true,
    message: message,
    data: data || null
  });
}

function fail(res, statusCode, message, errors) {
  res.status(statusCode).json({
    success: false,
    message: message,
    errors: errors || null
  });
}

module.exports = {
  success: success,
  fail: fail
};
