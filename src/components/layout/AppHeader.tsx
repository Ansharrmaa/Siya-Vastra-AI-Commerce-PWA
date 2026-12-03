import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { BrandLogo } from '@/components/common/BrandLogo';
import { NavbarSearch } from '@/components/layout/NavbarSearch';

interface AppHeaderProps {
  cartCount?: number;
  onOpenCart?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  cartCount: propCartCount,
  onOpenCart,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const { cartCount: contextCartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const cartCount = propCartCount !== undefined ? propCartCount : contextCartCount;
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const handleLogout = async () => {
    setDropdownOpen(false);
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 glass-surface border-b border-rose-900/10 backdrop-blur-md bg-white/85">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo — Navigates to /customerhome */}
        <Link to="/customerhome" className="flex items-center flex-shrink-0">
          <BrandLogo variant="light" />
        </Link>

        {/* Smart Search Command Bar in Navbar Only */}
        <NavbarSearch variant="desktop" />

        {/* Right Section: Admin Return CTA OR Wishlist + Cart Icon + Profile Dropdown / Auth Actions */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {isAdmin && (
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-[#881337] hover:bg-[#6d0f2b] text-white text-xs sm:text-sm font-semibold shadow-md shadow-rose-950/20 transition-all whitespace-nowrap"
              aria-label="Return to Admin Dashboard"
            >
              <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
              <span className="hidden lg:inline">Admin Dashboard</span>
              <span className="lg:hidden">Admin</span>
            </Link>
          )}

          {isAuthenticated && !isAdmin && (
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

          {/* Cart Icon — Only for Guests & Customers (Admins cannot place orders) */}
          {!isAdmin && (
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
          )}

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
                    {isAdmin ? 'Administrator' : 'Privé Member'}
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
                        {isAdmin ? 'Atelier Administrator' : 'Siya Vastra Privé'}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                      {user.username}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>

                  {/* Links */}
                  <div className="py-1">
                    {isAdmin ? (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-[#881337] bg-rose-50/70 hover:bg-rose-100/70 transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#881337]" />
                        <span>Back to Admin Dashboard</span>
                      </Link>
                    ) : (
                      <>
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
                      </>
                    )}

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

      {/* Compact Mobile Smart Search Bar inside Navbar */}
      <div className="md:hidden px-4 pb-3">
        <NavbarSearch variant="mobile" />
      </div>
    </header>
  );
};
