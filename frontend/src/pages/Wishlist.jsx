import { Link, useNavigate } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';

function Wishlist() {
  const navigate = useNavigate();
  const { wishlist, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  function moveToCart(item) {
    addToCart({
      productId: item.productId?._id,
      quantity: 1,
      selectedSize: (item.productId?.sizeOptions || [])[0] || ''
    }).then(function () {
      navigate('/cart');
    });
  }

  if (loading) {
    return (
      <div className="section-shell flex min-h-[50vh] items-center justify-center py-12">
        <Loader label="Loading wishlist" />
      </div>
    );
  }

  return (
    <div className="section-shell py-12">
      <div className="mb-10 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700">
          Wishlist
        </p>
        <h1 className="text-4xl font-extrabold text-slate-900">
          Save looks you want to revisit before buying.
        </h1>
      </div>

      {!wishlist.items?.length ? (
        <div className="glass-card card-border rounded-[2rem] p-8">
          <p className="text-slate-600">Your wishlist is empty right now.</p>
          <Link to="/products" className="mt-4 inline-flex text-sm font-bold text-cyan-700">
            Explore products
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {wishlist.items.map(function (item) {
            return (
              <article
                key={item.productId?._id}
                className="glass-card card-border overflow-hidden rounded-[2rem]"
              >
                <img
                  src={item.productId?.productImageUrl}
                  alt={item.productId?.name}
                  className="h-80 w-full object-cover"
                />
                <div className="space-y-4 p-5">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-700">
                      {item.productId?.audience || 'kids'}
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-slate-900">{item.productId?.name}</h2>
                  </div>
                  <p className="text-lg font-extrabold text-slate-900">Rs. {item.productId?.price}</p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={function () {
                        moveToCart(item);
                      }}
                      className="rounded-full bg-cyan-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-800"
                    >
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={function () {
                        removeFromWishlist(item.productId?._id);
                      }}
                      className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
