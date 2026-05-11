import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import Loader from '../components/Loader';

function UserDashboard() {
  const { user } = useAuth();
  const { wishlist } = useWishlist();
  const [orders, setOrders] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([axiosClient.get('/orders/my-orders'), axiosClient.get('/tryon/user/history')])
      .then(function (responses) {
        setOrders(responses[0].data.data || []);
        setHistory(responses[1].data.data || []);
      })
      .finally(function () {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="section-shell flex min-h-[50vh] items-center justify-center py-12">
        <Loader label="Loading account settings" />
      </div>
    );
  }

  return (
    <div className="section-shell space-y-10 py-12">
      <div className="glass-card card-border rounded-[2.5rem] p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700">
          User Settings
        </p>
        <h1 className="mt-3 text-4xl font-extrabold text-slate-900">Hello, {user?.name}</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Manage your account info, orders, wishlist, and try-on history from one place.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <section className="glass-card card-border rounded-[2.5rem] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Account Info</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Name</p>
              <p className="mt-2 text-lg font-bold text-slate-900">{user?.name}</p>
            </div>
            <div className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Email</p>
              <p className="mt-2 text-lg font-bold text-slate-900">{user?.email}</p>
            </div>
            <div className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Role</p>
              <p className="mt-2 text-lg font-bold capitalize text-slate-900">{user?.role}</p>
            </div>
            <div className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Saved Styles</p>
              <p className="mt-2 text-lg font-bold text-slate-900">{wishlist.items?.length || 0} items</p>
            </div>
          </div>
        </section>

        <section className="glass-card card-border rounded-[2.5rem] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">At a Glance</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[1.5rem] bg-cyan-50 p-4">
              <p className="text-sm text-cyan-700">Orders</p>
              <p className="mt-3 text-4xl font-extrabold text-slate-900">{orders.length}</p>
            </div>
            <div className="rounded-[1.5rem] bg-fuchsia-50 p-4">
              <p className="text-sm text-fuchsia-700">Try-On Requests</p>
              <p className="mt-3 text-4xl font-extrabold text-slate-900">{history.length}</p>
            </div>
            <div className="rounded-[1.5rem] bg-emerald-50 p-4">
              <p className="text-sm text-emerald-700">Wishlist</p>
              <p className="mt-3 text-4xl font-extrabold text-slate-900">{wishlist.items?.length || 0}</p>
            </div>
            <div className="rounded-[1.5rem] bg-amber-50 p-4">
              <p className="text-sm text-amber-700">Latest Status</p>
              <p className="mt-3 text-lg font-bold text-slate-900">
                {orders[0]?.orderStatus || 'No order yet'}
              </p>
            </div>
          </div>
        </section>
      </div>

      <section className="glass-card card-border rounded-[2.5rem] p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">User Settings Shortcuts</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
          <Link
            to="/dashboard"
            className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5"
          >
            Account Info
          </Link>
          <Link
            to="/dashboard"
            className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5"
          >
            Orders
          </Link>
          <Link
            to="/wishlist"
            className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5"
          >
            Wishlist
          </Link>
          <Link
            to="/try-on-history"
            className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4 text-sm font-semibold text-slate-900 transition hover:-translate-y-0.5"
          >
            Try-On History
          </Link>
        </div>
      </section>

      <section className="glass-card card-border rounded-[2.5rem] p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Recent Orders</h2>
        </div>
        <div className="space-y-4">
          {orders.length ? (
            orders.map(function (order) {
              return (
                <div
                  key={order._id}
                  className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="font-semibold text-slate-900">{order.orderStatus}</p>
                    <p className="text-sm text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    {order.items.length} item(s) | Rs. {order.totalAmount}
                  </p>
                </div>
              );
            })
          ) : (
            <p className="text-slate-600">No orders yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

export default UserDashboard;
