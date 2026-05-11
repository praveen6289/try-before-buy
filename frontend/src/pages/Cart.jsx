import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';

function Cart() {
  const { cart, loading, subtotal, updateCart, removeFromCart } = useCart();

  if (loading) {
    return (
      <div className="section-shell flex min-h-[50vh] items-center justify-center py-12">
        <Loader label="Loading cart" />
      </div>
    );
  }

  return (
    <div className="section-shell py-12">
      <div className="mb-10 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          Shopping Cart
        </p>
        <h1 className="text-4xl font-extrabold text-slate-900">
          Review the styles you are ready to buy.
        </h1>
      </div>

      {!cart.items?.length ? (
        <div className="glass-card card-border rounded-[2rem] p-8">
          <p className="text-slate-600">Your cart is empty right now.</p>
          <Link to="/products" className="mt-4 inline-flex text-sm font-bold text-orange-600">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            {cart.items.map(function (item) {
              return (
                <article
                  key={item.productId?._id + '-' + item.selectedSize}
                  className="glass-card card-border grid gap-4 rounded-[2rem] p-5 md:grid-cols-[140px_1fr]"
                >
                  <img
                    src={item.previewUrl || item.productId?.productImageUrl}
                    alt={item.productId?.name}
                    className="h-40 w-full rounded-[1.5rem] object-cover"
                  />
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="space-y-2">
                      <h2 className="text-xl font-bold text-slate-900">
                        {item.productId?.name}
                      </h2>
                      <p className="text-sm text-slate-500">Size: {item.selectedSize || 'NA'}</p>
                      <p className="text-lg font-extrabold text-slate-900">
                        Rs. {item.productId?.price}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={function (event) {
                          updateCart({
                            productId: item.productId?._id,
                            quantity: Number(event.target.value),
                            selectedSize: item.selectedSize
                          });
                        }}
                        className="w-20 rounded-2xl border border-slate-200 bg-white px-3 py-2"
                      />
                      <button
                        type="button"
                        onClick={function () {
                          removeFromCart(item.productId?._id);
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

          <aside className="glass-card card-border h-fit rounded-[2rem] p-6">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              Order Summary
            </p>
            <div className="mt-6 flex items-center justify-between text-lg font-semibold text-slate-700">
              <span>Subtotal</span>
              <span>Rs. {subtotal}</span>
            </div>
            <div className="mt-4 flex items-center justify-between text-xl font-extrabold text-slate-900">
              <span>Total</span>
              <span>Rs. {subtotal}</span>
            </div>
            <Link
              to="/checkout"
              className="mt-6 inline-flex w-full justify-center rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Proceed to Checkout
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Cart;
