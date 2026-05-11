var jwt = require('jsonwebtoken');
var User = require('../models/User');

function authMiddleware(req, res, next) {
  var authHeader = req.headers.authorization || '';
  var token = authHeader.indexOf('Bearer ') === 0 ? authHeader.split(' ')[1] : null;

  if (!token) {
    res.status(401).json({
      success: false,
      message: 'Authentication token missing'
    });
    return;
  }

  jwt.verify(token, process.env.JWT_SECRET || '', function (error, decoded) {
    if (error || !decoded || !decoded.id) {
      res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
      return;
    }

    User.findById(decoded.id)
      .select('-password')
      .then(function (user) {
        if (!user) {
          res.status(401).json({
            success: false,
            message: 'User not found'
          });
          return;
        }

        req.user = user;
        next();
      })
      .catch(next);
  });
}

module.exports = authMiddleware;
