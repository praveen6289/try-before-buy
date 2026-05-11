import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Loader from '../components/Loader';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [tryOnRequests, setTryOnRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      axiosClient.get('/admin/stats'),
      axiosClient.get('/admin/orders'),
      axiosClient.get('/admin/tryon-requests')
    ])
      .then(function (responses) {
        setStats(responses[0].data.data);
        setOrders((responses[1].data.data || []).slice(0, 5));
        setTryOnRequests((responses[2].data.data || []).slice(0, 5));
      })
      .finally(function () {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="section-shell flex min-h-[50vh] items-center justify-center py-12">
        <Loader label="Loading admin dashboard" />
      </div>
    );
  }

  return (
    <div className="section-shell space-y-10 py-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
            Admin Console
          </p>
          <h1 className="mt-3 text-4xl font-extrabold text-slate-900">
            Monitor sales, stock, and virtual try-on demand.
          </h1>
        </div>
        <Link
          to="/admin/products"
          className="rounded-full bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
        >
          Manage Products
        </Link>
      </div>

      <div className="grid gap-6 md:grid-cols-5">
        {[
          ['Users', stats?.users],
          ['Products', stats?.products],
          ['Orders', stats?.orders],
          ['Try-Ons', stats?.tryOnRequests],
          ['Revenue', 'Rs. ' + stats?.revenue]
        ].map(function (item) {
          return (
            <div key={item[0]} className="glass-card card-border rounded-[2rem] p-6">
              <p className="text-sm text-slate-500">{item[0]}</p>
              <p className="mt-3 text-3xl font-extrabold text-slate-900">{item[1]}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-8 xl:grid-cols-2">
        <section className="glass-card card-border rounded-[2.5rem] p-6">
          <h2 className="text-2xl font-bold text-slate-900">Recent Orders</h2>
          <div className="mt-5 space-y-4">
            {orders.map(function (order) {
              return (
                <div key={order._id} className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-900">{order.userId?.name}</p>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {order.paymentStatus}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">
                    Rs. {order.totalAmount} • {order.items.length} item(s)
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="glass-card card-border rounded-[2.5rem] p-6">
          <h2 className="text-2xl font-bold text-slate-900">Recent Try-On Requests</h2>
          <div className="mt-5 space-y-4">
            {tryOnRequests.map(function (request) {
              return (
                <div
                  key={request._id}
                  className="rounded-[1.5rem] border border-slate-100 bg-white/70 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-slate-900">{request.userId?.name}</p>
                    <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
                      {request.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{request.productId?.name}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
