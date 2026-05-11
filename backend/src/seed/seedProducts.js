require('dotenv').config({ path: __dirname + '/../../.env' });

var mongoose = require('mongoose');
var connectDB = require('../config/db');
var Product = require('../models/Product');
var externalProductService = require('../services/externalProductService');

var sampleProducts = [
  {
    name: 'Sunbeam Festive Frock',
    category: 'Frocks',
    audience: 'kids',
    ageGroup: '2-5 Years',
    sizeOptions: ['2-3Y', '3-4Y', '4-5Y'],
    color: 'Coral Peach',
    price: 1299,
    mrp: 1799,
    description: 'Layered party frock with soft net detailing and breathable lining.',
    fabric: 'Cotton Blend',
    gsm: '180',
    productImageUrl: 'https://placehold.co/600x800/png?text=Sunbeam+Festive+Frock',
    garmentImageUrl: 'https://placehold.co/600x800/png?text=Sunbeam+Garment',
    stock: 18,
    isActive: true
  },
  {
    name: 'Metro Ease Linen Shirt',
    category: 'Shirts',
    audience: 'men',
    ageGroup: 'Adults',
    sizeOptions: ['S', 'M', 'L', 'XL'],
    color: 'Slate Blue',
    price: 1699,
    mrp: 2299,
    description: 'Breathable linen blend shirt with a polished everyday fit.',
    fabric: 'Linen Blend',
    gsm: '210',
    productImageUrl: 'https://placehold.co/600x800/png?text=Metro+Ease+Shirt',
    garmentImageUrl: 'https://placehold.co/600x800/png?text=Metro+Ease+Garment',
    stock: 25,
    isActive: true
  },
  {
    name: 'Luna Drape Midi Dress',
    category: 'Dresses',
    audience: 'women',
    ageGroup: 'Adults',
    sizeOptions: ['XS', 'S', 'M', 'L'],
    color: 'Rosewood',
    price: 2199,
    mrp: 2899,
    description: 'Soft drape midi dress designed for day-to-evening styling.',
    fabric: 'Viscose Crepe',
    gsm: '200',
    productImageUrl: 'https://placehold.co/600x800/png?text=Luna+Drape+Dress',
    garmentImageUrl: 'https://placehold.co/600x800/png?text=Luna+Drape+Garment',
    stock: 12,
    isActive: true
  }
];

connectDB()
  .then(function () {
    return externalProductService
      .importProducts({
        provider: process.env.EXTERNAL_PRODUCT_PROVIDER || 'dummyjson',
        replaceExisting: true
      })
      .catch(function () {
        return Product.deleteMany({}).then(function () {
          return Product.insertMany(sampleProducts);
        });
      });
  })
  .then(function (products) {
    console.log('Seeded products:', products.length);
    return mongoose.connection.close();
  })
  .catch(function (error) {
    console.error('Seed failed:', error.message);
    mongoose.connection.close();
    process.exit(1);
  });
