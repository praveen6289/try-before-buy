var express = require('express');
var cors = require('cors');
var helmet = require('helmet');
var rateLimit = require('express-rate-limit');

var authRoutes = require('./routes/authRoutes');
var productRoutes = require('./routes/productRoutes');
var uploadRoutes = require('./routes/uploadRoutes');
var tryOnRoutes = require('./routes/tryOnRoutes');
var cartRoutes = require('./routes/cartRoutes');
var wishlistRoutes = require('./routes/wishlistRoutes');
var orderRoutes = require('./routes/orderRoutes');
var adminRoutes = require('./routes/adminRoutes');
var sizeRoutes = require('./routes/sizeRoutes');
var errorMiddleware = require('./middlewares/errorMiddleware');

var app = express();
var limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false
});

app.use(helmet());
app.use(
  cors({
    origin: function (origin, callback) {
      var allowedOrigins = [
        process.env.FRONTEND_URL || 'http://localhost:5173',
        'http://127.0.0.1:5173'
      ];

      if (!origin || allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
        return;
      }

      callback(new Error('CORS not allowed'));
    },
    credentials: true
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/api', limiter);

app.get('/api/health', function (req, res) {
  res.json({
    success: true,
    message: 'Try Before Buy API is healthy',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/tryon', tryOnRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/size', sizeRoutes);

app.use(function (req, res) {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.use(errorMiddleware);

module.exports = app;
