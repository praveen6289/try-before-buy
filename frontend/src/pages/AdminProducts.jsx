import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import Loader from '../components/Loader';

var initialForm = {
  name: '',
  category: '',
  audience: 'kids',
  ageGroup: '',
  sizeOptions: '',
  color: '',
  price: '',
  mrp: '',
  description: '',
  fabric: '',
  gsm: '',
  stock: '',
  productImageUrl: '',
  garmentImageUrl: '',
  isActive: true
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [productImageFile, setProductImageFile] = useState(null);
  const [garmentImageFile, setGarmentImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [message, setMessage] = useState('');

  function fetchProducts() {
    return axiosClient
      .get('/products/admin/all')
      .then(function (response) {
        setProducts(response.data.data || []);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(function () {
    fetchProducts();
  }, []);

  function handleChange(event) {
    var value =
      event.target.type === 'checkbox' ? event.target.checked : event.target.value;

    setForm(function (prev) {
      return {
        ...prev,
        [event.target.name]: value
      };
    });
  }

  function uploadImage(file) {
    if (!file) {
      return Promise.resolve('');
    }

    var formData = new FormData();
    formData.append('image', file);

    return axiosClient
      .post('/uploads/product-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      .then(function (response) {
        return response.data.data.imageUrl;
      });
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');

    Promise.all([uploadImage(productImageFile), uploadImage(garmentImageFile)])
      .then(function (urls) {
        return axiosClient.post('/products/admin', {
          ...form,
          productImageUrl: urls[0] || form.productImageUrl,
          garmentImageUrl: urls[1] || form.garmentImageUrl
        });
      })
      .then(function () {
        setForm(initialForm);
        setProductImageFile(null);
        setGarmentImageFile(null);
        setMessage('Product created successfully.');
        return fetchProducts();
      })
      .catch(function (error) {
        setMessage(error.response?.data?.message || 'Product creation failed.');
      })
      .finally(function () {
        setSubmitting(false);
      });
  }

  function importExternalProducts() {
    setImporting(true);
    setMessage('');

    axiosClient
      .post('/products/admin/import-external', {
        provider: 'dummyjson',
        replaceExisting: true
      })
      .then(function (response) {
        setMessage(
          'Imported ' +
            response.data.data.importedCount +
            ' real-image demo products from ' +
            response.data.data.provider +
            '.'
        );
        return fetchProducts();
      })
      .catch(function (error) {
        setMessage(error.response?.data?.message || 'External product import failed.');
      })
      .finally(function () {
        setImporting(false);
      });
  }

  function updateStock(productId, stock) {
    var product = products.find(function (item) {
      return item._id === productId;
    });

    if (!product) {
      return;
    }

    axiosClient
      .put('/products/admin/' + productId, {
        ...product,
        sizeOptions: product.sizeOptions.join(','),
        stock: Number(stock)
      })
      .then(fetchProducts);
  }

  function deleteProduct(productId) {
    axiosClient.delete('/products/admin/' + productId).then(fetchProducts);
  }

  return (
    <div className="section-shell space-y-10 py-12">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          Admin Products
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-slate-900">
          Add garments, upload assets, and manage inventory.
        </h1>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={importExternalProducts}
            disabled={importing}
            className="rounded-full bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {importing ? 'Importing Demo Products...' : 'Import Real Demo Products'}
          </button>
          <p className="self-center text-sm text-slate-500">
            Pulls real product photos from a free external catalog adapter for testing.
          </p>
        </div>
      </div>

      <section className="glass-card card-border rounded-[2.5rem] p-6">
        <h2 className="text-2xl font-bold text-slate-900">Create Product</h2>
        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            ['name', 'Product Name'],
            ['category', 'Category'],
            ['ageGroup', 'Age Group'],
            ['sizeOptions', 'Size Options (comma separated)'],
            ['color', 'Color'],
            ['price', 'Price'],
            ['mrp', 'MRP'],
            ['fabric', 'Fabric'],
            ['gsm', 'GSM'],
            ['stock', 'Stock'],
            ['productImageUrl', 'Product Image URL (optional)'],
            ['garmentImageUrl', 'Garment Image URL (optional)']
          ].map(function (field) {
            return (
              <input
                key={field[0]}
                name={field[0]}
                value={form[field[0]]}
                onChange={handleChange}
                placeholder={field[1]}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
              />
            );
          })}
          <select
            name="audience"
            value={form.audience}
            onChange={handleChange}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-orange-400"
          >
            <option value="kids">Kids</option>
            <option value="women">Women</option>
            <option value="men">Men</option>
            <option value="unisex">Unisex</option>
          </select>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Description"
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-orange-400 md:col-span-2"
            rows="4"
          />
          <label className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            Upload Product Image
            <input
              type="file"
              className="mt-2 block"
              onChange={function (event) {
                setProductImageFile(event.target.files?.[0] || null);
              }}
            />
          </label>
          <label className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
            Upload Garment Image
            <input
              type="file"
              className="mt-2 block"
              onChange={function (event) {
                setGarmentImageFile(event.target.files?.[0] || null);
              }}
            />
          </label>
          <label className="flex items-center gap-3 text-sm font-medium text-slate-700 md:col-span-2">
            <input
              type="checkbox"
              name="isActive"
              checked={form.isActive}
              onChange={handleChange}
            />
            Product is active
          </label>
          {message && <p className="text-sm text-slate-600 md:col-span-2">{message}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 md:col-span-2"
          >
            {submitting ? 'Saving product...' : 'Create Product'}
          </button>
        </form>
      </section>

      <section className="glass-card card-border rounded-[2.5rem] p-6">
        <h2 className="text-2xl font-bold text-slate-900">Inventory</h2>
        {loading ? (
          <div className="mt-5">
            <Loader label="Loading products" />
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {products.map(function (product) {
              return (
                <div
                  key={product._id}
                  className="grid gap-4 rounded-[1.5rem] border border-slate-100 bg-white/70 p-4 md:grid-cols-[120px_1fr_auto]"
                >
                  <img
                    src={product.productImageUrl}
                    alt={product.name}
                    className="h-28 w-full rounded-[1.25rem] object-cover"
                  />
                  <div>
                    <p className="text-lg font-bold text-slate-900">{product.name}</p>
                    <p className="text-sm text-slate-500">
                      {(product.audience || 'kids') + ' | ' + product.category + ' | ' + product.ageGroup}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      defaultValue={product.stock}
                      onBlur={function (event) {
                        updateStock(product._id, event.target.value);
                      }}
                      className="w-24 rounded-2xl border border-slate-200 bg-white px-3 py-2"
                    />
                    <button
                      type="button"
                      onClick={function () {
                        deleteProduct(product._id);
                      }}
                      className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminProducts;
