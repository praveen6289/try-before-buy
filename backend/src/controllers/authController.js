var bcrypt = require('bcryptjs');
var jwt = require('jsonwebtoken');
var User = require('../models/User');
var responseHandler = require('../utils/responseHandler');
var validator = require('../utils/validator');

function createToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'secret', {
    expiresIn: '7d'
  });
}

function register(req, res, next) {
  var missing = validator.requireFields(req.body, ['name', 'email', 'password']);

  if (missing.length) {
    responseHandler.fail(res, 400, 'Missing required fields', missing);
    return;
  }

  if (!validator.isEmail(req.body.email)) {
    responseHandler.fail(res, 400, 'Invalid email address');
    return;
  }

  if (String(req.body.password).length < 6) {
    responseHandler.fail(res, 400, 'Password must be at least 6 characters');
    return;
  }

  User.findOne({ email: String(req.body.email).toLowerCase() })
    .then(function (existingUser) {
      if (existingUser) {
        responseHandler.fail(res, 409, 'Email already registered');
        return null;
      }

      return bcrypt.hash(req.body.password, 10).then(function (hashedPassword) {
        return User.create({
          name: req.body.name,
          email: String(req.body.email).toLowerCase(),
          password: hashedPassword,
          role: 'user'
        });
      });
    })
    .then(function (user) {
      if (!user) {
        return;
      }

      responseHandler.success(res, 201, 'User registered successfully', {
        token: createToken(user._id),
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        }
      });
    })
    .catch(next);
}

function login(req, res, next) {
  var missing = validator.requireFields(req.body, ['email', 'password']);

  if (missing.length) {
    responseHandler.fail(res, 400, 'Missing login credentials', missing);
    return;
  }

  User.findOne({ email: String(req.body.email).toLowerCase() })
    .then(function (user) {
      if (!user) {
        responseHandler.fail(res, 401, 'Invalid email or password');
        return null;
      }

      return bcrypt.compare(req.body.password, user.password).then(function (isMatch) {
        if (!isMatch) {
          responseHandler.fail(res, 401, 'Invalid email or password');
          return null;
        }

        responseHandler.success(res, 200, 'Login successful', {
          token: createToken(user._id),
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
          }
        });

        return null;
      });
    })
    .catch(next);
}

function getProfile(req, res) {
  responseHandler.success(res, 200, 'Profile fetched successfully', req.user);
}

module.exports = {
  register: register,
  login: login,
  getProfile: getProfile
};
