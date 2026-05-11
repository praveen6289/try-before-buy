var axios = require('axios');
var Product = require('../models/Product');

var categoryConfigs = [
  {
    slug: 'womens-dresses',
    category: 'Dresses',
    audience: 'women',
    ageGroup: 'Adults',
    sizeOptions: ['XS', 'S', 'M', 'L'],
    color: 'Assorted Tones',
    fabric: 'Soft Poly Blend',
    gsm: '180'
  },
  {
    slug: 'mens-shirts',
    category: 'Shirts',
    audience: 'men',
    ageGroup: 'Adults',
    sizeOptions: ['S', 'M', 'L', 'XL'],
    color: 'Classic Tones',
    fabric: 'Cotton Blend',
    gsm: '200'
  },
  {
    slug: 'tops',
    category: 'Tops',
    audience: 'unisex',
    ageGroup: 'Teens & Adults',
    sizeOptions: ['S', 'M', 'L'],
    color: 'Mixed Colors',
    fabric: 'Cotton Jersey',
    gsm: '190'
  }
];

function getProvider() {
  return process.env.EXTERNAL_PRODUCT_PROVIDER || 'dummyjson';
}

function normalizePrice(price) {
  var numericPrice = Number(price || 0);
  return numericPrice > 0 ? numericPrice : 999;
}

function deriveMrp(price, discountPercentage) {
  var basePrice = normalizePrice(price);
  var discount = Number(discountPercentage || 0);

  if (discount <= 0 || discount >= 100) {
    return Math.round(basePrice * 1.25);
  }

  return Math.round((basePrice / (1 - discount / 100)) * 100) / 100;
}

function sanitizeName(value) {
  return String(value || 'Fashion Outfit')
    .replace(/\s+/g, ' ')
    .trim();
}

function mapDummyJsonProduct(item, categoryConfig, index) {
  var productName = sanitizeName(item.title);
  var stock = Number(item.stock || 0);
  var productImageUrl =
    item.thumbnail ||
    (Object.prototype.toString.call(item.images) === '[object Array]' && item.images.length
      ? item.images[0]
      : '');

  return {
    name: productName,
    category: categoryConfig.category,
    audience: categoryConfig.audience,
    ageGroup: categoryConfig.ageGroup,
    sizeOptions: categoryConfig.sizeOptions,
    color: categoryConfig.color,
    price: normalizePrice(item.price),
    mrp: deriveMrp(item.price, item.discountPercentage),
    description:
      sanitizeName(item.description) +
      ' Imported from DummyJSON for realistic storefront image testing.',
    fabric: categoryConfig.fabric,
    gsm: categoryConfig.gsm,
    productImageUrl: productImageUrl,
    garmentImageUrl: productImageUrl,
    stock: stock > 0 ? stock : 10 + index,
    isActive: true
  };
}

function fetchDummyJsonCategory(categoryConfig) {
  var baseUrl = process.env.DUMMYJSON_BASE_URL || 'https://dummyjson.com';
  var url = baseUrl + '/products/category/' + categoryConfig.slug + '?limit=0';

  return axios.get(url).then(function (response) {
    var products = (response.data && response.data.products) || [];

    return products
      .filter(function (item) {
        return item && item.thumbnail;
      })
      .map(function (item, index) {
        return mapDummyJsonProduct(item, categoryConfig, index);
      });
  });
}

function fetchDummyJsonProducts() {
  var requests = categoryConfigs.map(function (categoryConfig) {
    return fetchDummyJsonCategory(categoryConfig);
  });

  return Promise.all(requests).then(function (results) {
    return results.reduce(function (allProducts, currentBatch) {
      return allProducts.concat(currentBatch);
    }, []);
  });
}

function fetchEbayProducts() {
  var error = new Error(
    'eBay provider is not configured yet. Use dummyjson for free real-image testing or add eBay OAuth support.'
  );
  error.statusCode = 501;
  return Promise.reject(error);
}

var adapters = {
  dummyjson: fetchDummyJsonProducts,
  ebay: fetchEbayProducts
};

function fetchProducts(provider) {
  var selectedProvider = provider || getProvider();
  var adapter = adapters[selectedProvider];

  if (!adapter) {
    var error = new Error('Unsupported external product provider: ' + selectedProvider);
    error.statusCode = 400;
    return Promise.reject(error);
  }

  return adapter();
}

function importProducts(options) {
  options = options || {};

  return fetchProducts(options.provider).then(function (products) {
    var validProducts = products.filter(function (item) {
      return item.productImageUrl && item.garmentImageUrl;
    });

    if (options.replaceExisting) {
      return Product.deleteMany({}).then(function () {
        return Product.insertMany(validProducts);
      });
    }

    return Product.insertMany(validProducts);
  });
}

module.exports = {
  fetchProducts: fetchProducts,
  importProducts: importProducts,
  getProvider: getProvider
};
