import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Home, LayoutDashboard, ShoppingBag, Sparkles, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

const HIDDEN_PREFIXES = ['/admin', '/login', '/register', '/verify-otp', '/reset-password', '/products/'];

export const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  if (HIDDEN_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  const isAdmin = isAuthenticated && user?.role === 'ADMIN';

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#fcfaf7]/95 backdrop-blur-md border-t gold-hairline shadow-2xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-5 items-center h-16 px-1">
        <Link
          to="/customerhome"
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[10px] font-bold ${
            pathname === '/' || pathname === '/customerhome' ? 'text-[#881337]' : 'text-slate-600'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </Link>

        <Link
          to="/customerhome?occasion=Festive%20%26%20Diwali#product-catalog"
          className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[10px] font-bold text-slate-600 hover:text-[#881337]"
        >
          <Sparkles className="w-5 h-5 text-amber-600" />
          <span>Deals</span>
        </Link>

        {isAdmin ? (
          <Link
            to="/admin/dashboard"
            className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[10px] font-bold text-[#881337]"
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Admin</span>
          </Link>
        ) : (
          <Link
            to="/cart"
            className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[10px] font-bold ${
              pathname === '/cart' ? 'text-[#881337]' : 'text-slate-600'
            }`}
          >
            <div className="relative">
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#881337] text-white text-[9px] font-bold flex items-center justify-center">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </div>
            <span>Bag</span>
          </Link>
        )}

        <Link
          to={isAdmin ? '/customerhome' : '/wishlist'}
          className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[10px] font-bold ${
            pathname === '/wishlist' ? 'text-[#881337]' : 'text-slate-600'
          }`}
        >
          <div className="relative">
            <Heart className="w-5 h-5" />
            {!isAdmin && wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">
                {wishlistCount > 99 ? '99+' : wishlistCount}
              </span>
            )}
          </div>
          <span>Wishlist</span>
        </Link>

        <Link
          to={isAuthenticated ? (isAdmin ? '/admin/dashboard' : '/orders') : '/login'}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[48px] text-[10px] font-bold ${
            pathname === '/orders' ? 'text-[#881337]' : 'text-slate-600'
          }`}
        >
          <User className="w-5 h-5" />
          <span>{isAuthenticated ? (isAdmin ? 'Console' : 'Orders') : 'Sign In'}</span>
        </Link>
      </div>
    </nav>
  );
};
