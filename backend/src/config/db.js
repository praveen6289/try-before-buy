var mongoose = require('mongoose');

function connectDB() {
  if (!process.env.MONGO_URI) {
    return Promise.reject(new Error('MONGO_URI is missing'));
  }

  return mongoose.connect(process.env.MONGO_URI, {
    autoIndex: true
  });
}

module.exports = connectDB;
