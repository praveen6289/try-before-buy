import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Loader from '../components/Loader';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { toggleWishlist, isWishlisted } = useWishlist();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedSize, setSelectedSize] = useState('');
  const [message, setMessage] = useState('');
  const [wishlistMessage, setWishlistMessage] = useState('');

  var wishlisted = product ? isWishlisted(product._id) : false;

  useEffect(() => {
    axiosClient
      .get('/products/' + id)
      .then(function (response) {
        setProduct(response.data.data);
        setSelectedSize((response.data.data.sizeOptions || [])[0] || '');
      })
      .finally(function () {
        setLoading(false);
      });
  }, [id]);

  function handleAddToCart() {
    if (!product || !selectedSize) {
      setMessage('Select a size before adding the product to cart.');
      return;
    }

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    addToCart({
      productId: product._id,
      quantity: 1,
      selectedSize: selectedSize
    })
      .then(function () {
        setMessage('Added to cart successfully.');
      })
      .catch(function (error) {
        setMessage(error.response?.data?.message || 'Could not add the product to cart.');
      });
  }

  function handleWishlist() {
    if (!product) {
      return;
    }

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    toggleWishlist(product._id)
      .then(function (response) {
        setWishlistMessage(
          response.action === 'added' ? 'Added to wishlist.' : 'Removed from wishlist.'
        );
      })
      .catch(function (error) {
        setWishlistMessage(
          error.response?.data?.message || 'Could not update wishlist right now.'
        );
      });
  }

  if (loading) {
    return (
      <div className="section-shell flex min-h-[50vh] items-center justify-center py-12">
        <Loader label="Loading product details" />
      </div>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <div className="section-shell py-12">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="glass-card card-border overflow-hidden rounded-[2.5rem] p-4">
          <img
            src={product.productImageUrl}
            alt={product.name}
            className="w-full rounded-[2rem] object-cover"
          />
        </div>

        <div className="space-y-6">
          <div className="space-y-4">
            <span className="inline-flex rounded-full bg-orange-100 px-4 py-2 text-xs font-bold uppercase tracking-[0.3em] text-orange-700">
              {product.category}
            </span>
            <span className="ml-3 inline-flex rounded-full bg-slate-100 px-4 py-2 text-xs font-bold uppercase tracking-[0.3em] text-slate-700">
              {product.audience || 'kids'}
            </span>
            <h1 className="text-4xl font-extrabold text-slate-900">{product.name}</h1>
            <p className="text-lg leading-8 text-slate-600">{product.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl font-extrabold text-slate-900">
              Rs. {product.price}
            </span>
            <span className="text-lg text-slate-400 line-through">Rs. {product.mrp}</span>
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-sm font-semibold text-emerald-700">
              In stock: {product.stock}
            </span>
          </div>

          <div className="glass-card card-border rounded-[2rem] p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Audience
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {(product.audience || 'kids') + ' | ' + product.ageGroup}
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                  Fabric
                </p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{product.fabric}</p>
              </div>
            </div>

            <div className="mt-6">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
                Sizes
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.sizeOptions.map(function (size) {
                  var active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={function () {
                        setSelectedSize(size);
                      }}
                      className={
                        active
                          ? 'rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white'
                          : 'rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700'
                      }
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={handleAddToCart}
              className="rounded-full bg-cyan-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-cyan-800"
            >
              Add To Cart
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              className={
                wishlisted
                  ? 'rounded-full bg-fuchsia-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-fuchsia-700'
                  : 'rounded-full border border-fuchsia-200 bg-white px-6 py-3 text-sm font-bold text-fuchsia-700 transition hover:bg-fuchsia-50'
              }
            >
              {wishlisted ? 'Saved to Wishlist' : 'Add to Wishlist'}
            </button>
            <Link
              to={'/try-on/' + product._id}
              className="rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Try Before Buy
            </Link>
            <Link
              to="/products"
              className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Back to Products
            </Link>
          </div>
          {message && <p className="text-sm font-medium text-slate-600">{message}</p>}
          {wishlistMessage && <p className="text-sm font-medium text-fuchsia-700">{wishlistMessage}</p>}
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
