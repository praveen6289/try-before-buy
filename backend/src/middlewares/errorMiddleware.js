function errorMiddleware(error, req, res, next) {
  var statusCode = error.statusCode || 500;
  var message = error.message || 'Internal server error';

  if (res.headersSent) {
    next(error);
    return;
  }

  res.status(statusCode).json({
    success: false,
    message: message,
    stack:
      process.env.NODE_ENV === 'production' ? undefined : error.stack || undefined
  });
}

module.exports = errorMiddleware;
