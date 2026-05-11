import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

function ProductCard({ product }) {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toggleWishlist, isWishlisted } = useWishlist();
  var discountPercent = Math.round(
    ((product.mrp - product.price) / Math.max(product.mrp, 1)) * 100
  );
  var wishlisted = isWishlisted(product._id);

  function handleWishlist() {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    toggleWishlist(product._id);
  }

  return (
    <article className="glass-card card-border overflow-hidden rounded-[2rem]">
      <div className="relative">
        <img
          src={product.productImageUrl}
          alt={product.name}
          className="h-72 w-full object-cover"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
          {product.category}
        </span>
        <button
          type="button"
          onClick={handleWishlist}
          className={
            wishlisted
              ? 'absolute right-4 top-4 rounded-full bg-cyan-700 px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] text-white'
              : 'absolute right-4 top-4 rounded-full bg-white/90 px-3 py-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-700'
          }
        >
          {wishlisted ? 'Saved' : 'Wishlist'}
        </button>
      </div>
      <div className="space-y-4 p-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-500">
            <span>{product.ageGroup}</span>
            <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] uppercase tracking-[0.2em] text-slate-600">
              {product.audience || 'kids'}
            </span>
          </div>
          <h3 className="text-xl font-bold text-slate-900">{product.name}</h3>
          <p className="text-sm leading-6 text-slate-600">
            {product.description}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xl font-extrabold text-slate-900">
            Rs. {product.price}
          </span>
          <span className="text-sm text-slate-400 line-through">Rs. {product.mrp}</span>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {discountPercent}% off
          </span>
        </div>
        <Link
          to={'/products/' + product._id}
          className="inline-flex rounded-full bg-cyan-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-800"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}

export default ProductCard;
