import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

function Navbar() {
  const location = useLocation();
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { itemCount: wishlistCount } = useWishlist();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(
    function () {
      setMenuOpen(false);
    },
    [location.pathname, location.search]
  );

  function getLinkClass(active) {
    return active
      ? 'text-cyan-700'
      : 'text-slate-700 transition hover:text-cyan-700';
  }

  function isAudienceActive(audience) {
    var params = new URLSearchParams(location.search);
    return location.pathname === '/products' && params.get('audience') === audience;
  }

  function getUserLabel() {
    return user?.name ? user.name.split(' ')[0] : 'User';
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/60 bg-white/85 backdrop-blur-xl">
      <div className="section-shell flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,_#06b6d4,_#ec4899)] text-lg font-extrabold text-white shadow-lg shadow-cyan-200/70">
            TB
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-slate-900">
              Try Before Buy
            </p>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Virtual Fashion Try-On
            </p>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-5 text-sm font-semibold">
          <Link to="/" className={getLinkClass(location.pathname === '/')}>
            Home
          </Link>
          <Link to="/products?audience=men" className={getLinkClass(isAudienceActive('men'))}>
            Men
          </Link>
          <Link
            to="/products?audience=women"
            className={getLinkClass(isAudienceActive('women'))}
          >
            Women
          </Link>
          <Link to="/products?audience=kids" className={getLinkClass(isAudienceActive('kids'))}>
            Kids
          </Link>
          {user?.role === 'admin' && (
            <>
              <Link to="/admin" className={getLinkClass(location.pathname === '/admin')}>
                Admin
              </Link>
              <Link
                to="/admin/products"
                className={getLinkClass(location.pathname === '/admin/products')}
              >
                Manage Products
              </Link>
            </>
          )}
        </nav>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/cart"
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-0.5"
          >
            Cart ({itemCount})
          </Link>

          {user ? (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={function () {
                    setMenuOpen(function (prev) {
                      return !prev;
                    });
                  }}
                  className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  {getUserLabel()}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-3 w-72 rounded-[1.75rem] border border-slate-100 bg-white p-3 shadow-2xl shadow-slate-200/70">
                    <div className="rounded-[1.25rem] bg-slate-50 px-4 py-3">
                      <p className="text-sm font-bold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>

                    <div className="mt-3 space-y-1">
                      <Link
                        to="/dashboard"
                        className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-cyan-50 hover:text-cyan-700"
                      >
                        User Settings
                      </Link>
                      <Link
                        to="/dashboard"
                        className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-cyan-50 hover:text-cyan-700"
                      >
                        Orders
                      </Link>
                      <Link
                        to="/wishlist"
                        className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-cyan-50 hover:text-cyan-700"
                      >
                        Wishlist ({wishlistCount})
                      </Link>
                      <Link
                        to="/try-on-history"
                        className="block rounded-xl px-3 py-2 text-sm font-semibold text-slate-800 transition hover:bg-cyan-50 hover:text-cyan-700"
                      >
                        Try-On History
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={logout}
                className="rounded-full border border-cyan-200 px-4 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-cyan-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-800"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
