require('dotenv').config({ path: __dirname + '/../../.env' });

var mongoose = require('mongoose');
var connectDB = require('../config/db');
var externalProductService = require('../services/externalProductService');

connectDB()
  .then(function () {
    return externalProductService.importProducts({
      provider: process.env.EXTERNAL_PRODUCT_PROVIDER || 'dummyjson',
      replaceExisting: true
    });
  })
  .then(function (products) {
    console.log('Imported external products:', products.length);
    return mongoose.connection.close();
  })
  .catch(function (error) {
    console.error('External import failed:', error.message);
    mongoose.connection.close();
    process.exit(1);
  });
