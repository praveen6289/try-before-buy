import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';

function loadRazorpayScript() {
  return new Promise(function (resolve) {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    var script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = function () {
      resolve(true);
    };
    script.onerror = function () {
      resolve(false);
    };
    document.body.appendChild(script);
  });
}

function Checkout() {
  const navigate = useNavigate();
  const { cart, subtotal, fetchCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [shippingAddress, setShippingAddress] = useState({
    fullName: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India'
  });

  var hasItems = useMemo(function () {
    return Boolean(cart.items?.length);
  }, [cart.items]);

  function handleChange(event) {
    setShippingAddress(function (prev) {
      return {
        ...prev,
        [event.target.name]: event.target.value
      };
    });
  }

  function verifyOrder(payload) {
    return axiosClient.post('/orders/verify-payment', payload).then(function () {
      fetchCart();
      navigate('/dashboard');
    });
  }

  function handleCheckout() {
    setSubmitting(true);
    setMessage('');

    axiosClient
      .post('/orders/create-razorpay-order', {
        shippingAddress: shippingAddress
      })
      .then(function (response) {
        var orderData = response.data.data;

        if (orderData.provider === 'mock' || !orderData.paymentEnabled) {
          return verifyOrder({
            backendOrderId: orderData.backendOrderId,
            razorpayOrderId: orderData.razorpayOrderId,
            isMock: true
          });
        }

        return loadRazorpayScript().then(function (loaded) {
          if (!loaded) {
            throw new Error('Razorpay checkout failed to load.');
          }

          return new Promise(function (resolve, reject) {
            var razorpay = new window.Razorpay({
              key: orderData.razorpayKeyId,
              amount: orderData.amount,
              currency: orderData.currency,
              name: 'Try Before Buy',
              description: 'Fashion purchase',
              order_id: orderData.razorpayOrderId,
              handler: function (paymentResponse) {
                verifyOrder({
                  backendOrderId: orderData.backendOrderId,
                  razorpayOrderId: paymentResponse.razorpay_order_id,
                  razorpayPaymentId: paymentResponse.razorpay_payment_id,
                  razorpaySignature: paymentResponse.razorpay_signature
                })
                  .then(resolve)
                  .catch(reject);
              },
              prefill: {
                name: shippingAddress.fullName,
                contact: shippingAddress.phone
              },
              theme: {
                color: '#f97316'
              }
            });

            razorpay.on('payment.failed', function () {
              reject(new Error('Payment was not completed.'));
            });

            razorpay.open();
          });
        });
      })
      .catch(function (error) {
        setMessage(
          error.response?.data?.message || error.message || 'Checkout could not be completed.'
        );
      })
      .finally(function () {
        setSubmitting(false);
      });
  }

  return (
    <div className="section-shell py-12">
      <div className="mb-10 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          Checkout
        </p>
        <h1 className="text-4xl font-extrabold text-slate-900">
          Confirm shipping and complete the order.
        </h1>
      </div>

      {!hasItems ? (
        <div className="glass-card card-border rounded-[2rem] p-8">
          <p className="text-slate-600">Your cart is empty, so checkout is not available yet.</p>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="glass-card card-border rounded-[2rem] p-6">
            <p className="text-lg font-bold text-slate-900">Shipping Address</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {[
                ['fullName', 'Full Name'],
                ['phone', 'Phone Number'],
                ['line1', 'Address Line 1'],
                ['line2', 'Address Line 2'],
                ['city', 'City'],
                ['state', 'State'],
                ['postalCode', 'Postal Code'],
                ['country', 'Country']
              ].map(function (field) {
                return (
                  <input
                    key={field[0]}
                    name={field[0]}
                    value={shippingAddress[field[0]]}
                    onChange={handleChange}
                    placeholder={field[1]}
                    className={
                      'rounded-2xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-orange-400 ' +
                      (field[0] === 'line1' || field[0] === 'line2' ? 'sm:col-span-2' : '')
                    }
                  />
                );
              })}
            </div>
            {message && <p className="mt-4 text-sm text-rose-600">{message}</p>}
          </div>

          <aside className="glass-card card-border h-fit rounded-[2rem] p-6">
            {submitting && <Loader label="Creating payment order" />}
            <p className="mt-0 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
              Amount Payable
            </p>
            <div className="mt-6 space-y-3 text-sm text-slate-600">
              {cart.items.map(function (item) {
                return (
                  <div key={item.productId?._id + item.selectedSize} className="flex justify-between">
                    <span>{item.productId?.name}</span>
                    <span>
                      Rs. {(item.productId?.price || 0) * item.quantity}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-6 flex items-center justify-between text-xl font-extrabold text-slate-900">
              <span>Total</span>
              <span>Rs. {subtotal}</span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              disabled={submitting}
              className="mt-6 w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? 'Processing...' : 'Pay Now'}
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}

export default Checkout;
