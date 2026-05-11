import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Loader from '../components/Loader';
import ProductCard from '../components/ProductCard';
import heroVirtualTryOn from '../assets/hero-virtual-tryon.png';
import { useAuth } from '../context/AuthContext';

function Home() {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosClient
      .get('/products')
      .then(function (response) {
        setProducts(response.data.data || []);
      })
      .finally(function () {
        setLoading(false);
      });
  }, []);

  function getAudiencePreview(audience) {
    var match = products.find(function (product) {
      return (product.audience || 'kids') === audience;
    });

    return match ? match.productImageUrl : heroVirtualTryOn;
  }

  var audienceHighlights = [
    {
      label: 'Women',
      audience: 'women',
      copy: 'Browse dresses, kurtis, tops, and styling-forward statements with fresh fit previews.'
    },
    {
      label: 'Men',
      audience: 'men',
      copy: 'Explore shirts, trousers, and modern essentials with cart-ready shopping flows.'
    },
    {
      label: 'Kids',
      audience: 'kids',
      copy: 'Find playful outfits, festive looks, and sizing support built for faster family decisions.'
    }
  ];

  return (
    <div className="space-y-20 py-10">
      <section className="section-shell">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-7">
            <span className="inline-flex rounded-full bg-cyan-100 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.35em] text-cyan-800">
              Fashion Commerce Reimagined
            </span>
            <div className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-extrabold leading-tight sm:text-6xl">
                Shop brighter styles with a
                <span className="title-gradient"> fresher try-on journey.</span>
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-600">
                Build a storefront for women, men, and kids where shoppers can save looks,
                compare styles, preview outfits, and move into checkout with confidence.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/products"
                className="rounded-full bg-cyan-700 px-6 py-3 text-sm font-bold text-white transition hover:bg-cyan-800"
              >
                Shop Collections
              </Link>
              {!isAuthenticated && (
                <Link
                  to="/register"
                  className="rounded-full border border-fuchsia-200 bg-white px-6 py-3 text-sm font-bold text-fuchsia-700 transition hover:bg-fuchsia-50"
                >
                  Create Account
                </Link>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                'Save looks to wishlist',
                'Segment catalog by audience and category',
                'Preview styles before checkout'
              ].map(function (item) {
                return (
                  <div
                    key={item}
                    className="glass-card card-border rounded-[1.75rem] px-5 py-4 text-sm font-medium text-slate-700"
                  >
                    {item}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-8 top-10 h-28 w-28 rounded-full bg-cyan-300/30 blur-2xl" />
            <div className="absolute -right-8 bottom-12 h-32 w-32 rounded-full bg-fuchsia-300/30 blur-2xl" />
            <div className="glass-card card-border relative overflow-hidden rounded-[2.5rem] p-4">
              <img
                src={heroVirtualTryOn}
                alt="Virtual try-on preview"
                className="rounded-[2rem]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell">
        <div className="grid gap-6 md:grid-cols-3">
          {audienceHighlights.map(function (item) {
            return (
              <article key={item.label} className="glass-card card-border overflow-hidden rounded-[2rem]">
                <img
                  src={getAudiencePreview(item.audience)}
                  alt={item.label}
                  className="h-64 w-full object-cover"
                />
                <div className="space-y-3 p-6">
                  <p className="text-sm font-semibold uppercase tracking-[0.25em] text-cyan-700">
                    {item.label}
                  </p>
                  <p className="text-lg font-semibold leading-7 text-slate-900">{item.copy}</p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="section-shell">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">
              Featured Styles
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
              Discover a more energetic storefront across every shopper segment.
            </h2>
          </div>
          <Link to="/products" className="text-sm font-bold text-cyan-700">
            View all products
          </Link>
        </div>

        {loading ? (
          <Loader label="Loading featured products" />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {products.slice(0, 6).map(function (product) {
              return <ProductCard key={product._id} product={product} />;
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;
