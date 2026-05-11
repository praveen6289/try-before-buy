import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import Loader from '../components/Loader';
import ProductCard from '../components/ProductCard';

function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [audienceFilter, setAudienceFilter] = useState(searchParams.get('audience') || 'all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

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

  useEffect(
    function () {
      var nextAudience = searchParams.get('audience') || 'all';
      setAudienceFilter(nextAudience);
    },
    [searchParams]
  );

  function getProductAudience(product) {
    return product.audience || 'kids';
  }

  var availableCategories = useMemo(
    function () {
      var categories = [];

      products.forEach(function (product) {
        var matchesAudience =
          audienceFilter === 'all' || getProductAudience(product) === audienceFilter;

        if (matchesAudience && categories.indexOf(product.category) === -1) {
          categories.push(product.category);
        }
      });

      return categories.sort();
    },
    [products, audienceFilter]
  );

  var filteredProducts = useMemo(
    function () {
      return products.filter(function (product) {
        var matchesAudience =
          audienceFilter === 'all' || getProductAudience(product) === audienceFilter;
        var matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
        return matchesAudience && matchesCategory;
      });
    },
    [products, audienceFilter, categoryFilter]
  );

  var totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  var paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(
    function () {
      setCategoryFilter('all');
      setCurrentPage(1);
    },
    [audienceFilter]
  );

  useEffect(
    function () {
      setCurrentPage(1);
    },
    [categoryFilter]
  );

  function updateAudienceFilter(nextAudience) {
    if (nextAudience === 'all') {
      setSearchParams({});
      return;
    }

    setSearchParams({ audience: nextAudience });
  }

  return (
    <div className="section-shell py-12">
      <div className="mb-10 space-y-5">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-700">
          Catalog
        </p>
        <h1 className="text-4xl font-extrabold text-slate-900">
          Explore women, men, and kids collections category by category.
        </h1>
        <div className="flex flex-wrap gap-3">
          {[
            ['all', 'All'],
            ['women', 'Women'],
            ['men', 'Men'],
            ['kids', 'Kids'],
            ['unisex', 'Unisex']
          ].map(function (item) {
            var active = audienceFilter === item[0];
            return (
              <button
                key={item[0]}
                type="button"
                onClick={function () {
                  updateAudienceFilter(item[0]);
                }}
                className={
                  active
                    ? 'rounded-full bg-cyan-700 px-4 py-2 text-sm font-semibold text-white'
                    : 'rounded-full border border-cyan-100 bg-white px-4 py-2 text-sm font-semibold text-slate-700'
                }
              >
                {item[1]}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={function () {
              setCategoryFilter('all');
            }}
            className={
              categoryFilter === 'all'
                ? 'rounded-full bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white'
                : 'rounded-full border border-fuchsia-100 bg-white px-4 py-2 text-sm font-semibold text-slate-700'
            }
          >
            All categories
          </button>
          {availableCategories.map(function (category) {
            var active = categoryFilter === category;
            return (
              <button
                key={category}
                type="button"
                onClick={function () {
                  setCategoryFilter(category);
                }}
                className={
                  active
                    ? 'rounded-full bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white'
                    : 'rounded-full border border-fuchsia-100 bg-white px-4 py-2 text-sm font-semibold text-slate-700'
                }
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
      {loading ? (
        <Loader label="Loading products" />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {paginatedProducts.map(function (product) {
              return <ProductCard key={product._id} product={product} />;
            })}
          </div>
          {!paginatedProducts.length && (
            <div className="glass-card card-border mt-8 rounded-[2rem] p-8 text-slate-600">
              No products matched this audience/category combination yet.
            </div>
          )}
          {filteredProducts.length > pageSize && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={function () {
                  setCurrentPage(currentPage - 1);
                }}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }).map(function (_, index) {
                var page = index + 1;
                var active = currentPage === page;

                return (
                  <button
                    key={page}
                    type="button"
                    onClick={function () {
                      setCurrentPage(page);
                    }}
                    className={
                      active
                        ? 'rounded-full bg-cyan-700 px-4 py-2 text-sm font-semibold text-white'
                        : 'rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700'
                    }
                  >
                    {page}
                  </button>
                );
              })}
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={function () {
                  setCurrentPage(currentPage + 1);
                }}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ProductList;
