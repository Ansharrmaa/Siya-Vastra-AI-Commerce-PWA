import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LogOut,
  ShoppingBag,
  ChevronDown,
  LayoutDashboard,
  KeyRound,
  Sparkles,
  Package,
  Heart,
  LifeBuoy,
  Search,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

interface AppHeaderProps {
  cartCount?: number;
  onOpenCart?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  cartCount: propCartCount,
  onOpenCart,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount: contextCartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const cartCount = propCartCount !== undefined ? propCartCount : contextCartCount;
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const [searchText, setSearchText] = useState(urlQuery);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isStorefrontRoute =
    location.pathname === '/' || location.pathname === '/customerhome';

  useEffect(() => {
    setSearchText(urlQuery);
  }, [urlQuery]);

  // Live debounce search directly on storefront without losing input focus
  useEffect(() => {
    if (!isStorefrontRoute) return;
    const trimmed = searchText.trim();
    if (trimmed === urlQuery.trim()) return;
    const timer = setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (trimmed) {
        next.set('q', trimmed);
      } else {
        next.delete('q');
      }
      setSearchParams(next, { replace: true });
    }, 250);
    return () => clearTimeout(timer);
  }, [searchText, isStorefrontRoute, urlQuery, searchParams, setSearchParams]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchText.trim();
    if (isStorefrontRoute) {
      const next = new URLSearchParams(searchParams);
      if (trimmed) next.set('q', trimmed);
      else next.delete('q');
      setSearchParams(next, { replace: true });
      const el = document.getElementById('product-catalog');
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(
        trimmed
          ? `/customerhome?q=${encodeURIComponent(trimmed)}#product-catalog`
          : '/customerhome#product-catalog'
      );
    }
  };

  const handleClearSearch = () => {
    setSearchText('');
    if (isStorefrontRoute) {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      setSearchParams(next, { replace: true });
    }
  };

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 glass-surface border-b border-rose-900/10 backdrop-blur-md bg-white/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo — Navigates to /customerhome */}
        <Link to="/customerhome" className="flex items-center gap-3 group flex-shrink-0">
          <div className="w-11 h-11 rounded-2xl bg-[#881337] bg-gradient-to-tr from-rose-950 via-[#881337] to-rose-800 flex items-center justify-center text-white shadow-md shadow-rose-950/25 group-hover:scale-105 transition-transform duration-300">
            <span className="font-serif font-black text-xl italic tracking-tighter text-amber-200">
              SV
            </span>
          </div>
          <div>
            <span className="text-2xl font-serif font-extrabold tracking-tight text-slate-900 group-hover:text-rose-900 transition-colors">
              Siya <span className="text-[#881337]">Vastra</span>
            </span>
            <span className="block text-[10px] tracking-widest uppercase font-semibold text-rose-950/70 -mt-0.5">
              Haute Couture & Heritage
            </span>
          </div>
        </Link>

        {/* Centered Search Bar in Navbar Only */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="Search Siya Vastra catalog"
          className="hidden md:flex flex-1 max-w-xl mx-2 relative"
        >
          <Search className="w-4 h-4 text-[#881337]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search for Sarees, Sherwanis, Bandhgalas, Patola, Lehengas..."
            aria-label="Search products"
            className="w-full pl-10 pr-20 py-2.5 rounded-2xl border border-rose-200/80 bg-[#faf8f6] text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#881337] shadow-2xs transition-colors"
          />
          {searchText && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear search"
              className="absolute right-12 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Submit search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl bg-[#881337] text-white text-[11px] font-bold hover:bg-[#9f1239] transition-colors cursor-pointer"
          >
            Go
          </button>
        </form>

        {/* Right Section: Wishlist + Cart Icon + Profile Dropdown or Auth Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => navigate('/wishlist')}
              className="relative p-2.5 rounded-xl text-slate-700 hover:text-rose-900 hover:bg-rose-50/80 transition-colors border border-rose-100 shadow-sm cursor-pointer"
              aria-label="View Saved Wishlist"
            >
              <Heart className="w-5 h-5 text-slate-800" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-600 text-white text-[11px] font-bold flex items-center justify-center shadow-md">
                  {wishlistCount > 99 ? '99+' : wishlistCount}
                </span>
              )}
            </button>
          )}

          {/* Cart Icon — Navigates to /cart per ARCHITECTURE.md */}
          <button
            type="button"
            onClick={onOpenCart || (() => navigate('/cart'))}
            className="relative p-2.5 rounded-xl text-slate-700 hover:text-rose-900 hover:bg-rose-50/80 transition-colors border border-rose-100 shadow-sm cursor-pointer"
            aria-label="View Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5 text-slate-800" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#881337] text-white text-[11px] font-bold flex items-center justify-center shadow-md animate-pulse">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </button>

          {/* Profile Dropdown (Logged-In User) */}
          {isAuthenticated && user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl glass-surface-elevated text-xs font-semibold text-slate-800 border border-rose-900/10 shadow-sm hover:border-rose-300 hover:bg-rose-50/50 transition-all cursor-pointer"
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                <div className="w-7 h-7 rounded-xl bg-[#881337] text-white flex items-center justify-center text-xs font-bold shadow-sm">
                  {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-800 leading-tight">
                    {user.username}
                  </span>
                  <span className="text-[10px] text-rose-800 font-medium leading-none">
                    Privé Member
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180 text-rose-800' : ''
                  }`}
                />
              </button>

              {/* Dropdown Menu */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white/95 backdrop-blur-xl border border-rose-900/15 shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  {/* User Header */}
                  <div className="px-4 py-3 border-b border-rose-100/80">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-rose-700" />
                      <span className="text-[10px] uppercase font-bold tracking-wider text-rose-900">
                        Siya Vastra Privé
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                      {user.username}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>

                  {/* Links */}
                  <div className="py-1">
                    <Link
                      to="/orders"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:text-rose-900 hover:bg-rose-50/80 transition-colors"
                    >
                      <Package className="w-4 h-4 text-slate-500" />
                      <span>Orders</span>
                    </Link>

                    <Link
                      to="/wishlist"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center justify-between px-4 py-2.5 text-xs font-medium text-slate-700 hover:text-rose-900 hover:bg-rose-50/80 transition-colors"
                    >
                      <span className="flex items-center gap-2.5">
                        <Heart className="w-4 h-4 text-slate-500" />
                        <span>Saved Wishlist</span>
                      </span>
                      {wishlistCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-100 text-[#881337] text-[10px] font-bold">
                          {wishlistCount}
                        </span>
                      )}
                    </Link>

                    <Link
                      to="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:text-rose-900 hover:bg-rose-50/80 transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-slate-500" />
                      <span>Member Dashboard</span>
                    </Link>

                    <Link
                      to="/support"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:text-rose-900 hover:bg-rose-50/80 transition-colors"
                    >
                      <LifeBuoy className="w-4 h-4 text-slate-500" />
                      <span>Concierge Support</span>
                    </Link>

                    <Link
                      to="/change-password"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-slate-700 hover:text-rose-900 hover:bg-rose-50/80 transition-colors"
                    >
                      <KeyRound className="w-4 h-4 text-slate-500" />
                      <span>Security & Password</span>
                    </Link>
                  </div>

                  {/* Logout Action */}
                  <div className="pt-1 border-t border-rose-100/80">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-50/80 transition-colors text-left"
                    >
                      <LogOut className="w-4 h-4 text-red-600" />
                      <span>Log Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Auth Buttons (Guest) */
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/login"
                className="px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-rose-900 hover:bg-rose-50/80 rounded-xl transition-colors border border-transparent hover:border-rose-200/50"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="btn-maroon-solid px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl shadow-md shadow-rose-950/20 transition-all active:scale-[0.98] border border-rose-900/30 whitespace-nowrap"
              >
                Join Privé
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Compact Mobile Search Bar inside Navbar */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="w-4 h-4 text-[#881337]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search Sarees, Sherwanis, Bandhgalas..."
            aria-label="Mobile search products"
            className="w-full pl-9 pr-14 py-2 rounded-xl border border-rose-200 bg-[#faf8f6] text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#881337]"
          />
          {searchText && (
            <button
              type="button"
              onClick={handleClearSearch}
              aria-label="Clear mobile search"
              className="absolute right-9 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Go"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2 py-1 rounded-lg bg-[#881337] text-white text-[10px] font-bold"
          >
            Go
          </button>
        </form>
      </div>
    </header>
  );
};
