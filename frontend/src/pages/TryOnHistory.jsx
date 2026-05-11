import { useEffect, useState } from 'react';
import axiosClient from '../api/axiosClient';
import Loader from '../components/Loader';

function TryOnHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  function fetchHistory() {
    return axiosClient
      .get('/tryon/user/history')
      .then(function (response) {
        setHistory(response.data.data || []);
      })
      .finally(function () {
        setLoading(false);
      });
  }

  useEffect(() => {
    fetchHistory();
  }, []);

  function deleteHistoryItem(id) {
    axiosClient.delete('/tryon/user/history/' + id).then(function () {
      setHistory(function (prev) {
        return prev.filter(function (item) {
          return item._id !== id;
        });
      });
    });
  }

  return (
    <div className="section-shell py-12">
      <div className="mb-10 space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
          Try-On History
        </p>
        <h1 className="text-4xl font-extrabold text-slate-900">
          Revisit generated previews and compare outfit choices.
        </h1>
      </div>

      {loading ? (
        <Loader label="Loading try-on history" />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {history.map(function (item) {
            return (
              <article
                key={item._id}
                className="glass-card card-border overflow-hidden rounded-[2rem]"
              >
                <img
                  src={
                    item.generatedPreviewUrl ||
                    item.userPhotoUrl ||
                    'https://placehold.co/900x1200/png?text=Preview+Unavailable'
                  }
                  alt={item.productId?.name}
                  className="h-80 w-full object-cover"
                />
                <div className="space-y-3 p-5">
                  <h2 className="text-xl font-bold text-slate-900">{item.productId?.name}</h2>
                  <p className="text-sm text-slate-500">{item.aiProvider}</p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                      {item.status}
                    </span>
                    <button
                      type="button"
                      onClick={function () {
                        deleteHistoryItem(item._id);
                      }}
                      className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                    >
                      Delete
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

export default TryOnHistory;
