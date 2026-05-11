require('dotenv').config();

var http = require('http');
var connectDB = require('./src/config/db');
var app = require('./src/app');

var port = process.env.PORT || 5000;
var server = http.createServer(app);

connectDB()
  .then(function () {
    server.listen(port, function () {
      console.log('Backend server running on port ' + port);
    });
  })
  .catch(function (error) {
    console.error('Failed to start backend:', error.message);
    process.exit(1);
  });
