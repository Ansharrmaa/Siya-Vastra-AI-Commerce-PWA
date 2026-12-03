import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { FREE_SHIPPING_THRESHOLD } from '@/services/guestCartService';

export const MiniBagDrawer: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const {
    cart,
    cartCount,
    isMiniBagOpen,
    closeMiniBag,
    updateCartQuantity,
    refreshCartCount,
  } = useCart();

  const [busyProductId, setBusyProductId] = useState<number | null>(null);

  useEffect(() => {
    if (!isMiniBagOpen) return;
    refreshCartCount();
  }, [isMiniBagOpen, refreshCartCount]);

  useEffect(() => {
    if (!isMiniBagOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMiniBag();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMiniBagOpen, closeMiniBag]);

  if (!isMiniBagOpen) return null;

  const items = cart?.items || [];
  const subtotal = Number(cart?.summary?.subtotal || 0);
  const shipping = Number(cart?.summary?.shipping || 0);
  const total = Number(cart?.summary?.total || 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const freeShippingProgress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleQtyChange = async (productId: number, nextQty: number) => {
    setBusyProductId(productId);
    try {
      await updateCartQuantity(productId, nextQty);
    } finally {
      setBusyProductId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Slide-over shopping bag drawer"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] transition-opacity"
        onClick={closeMiniBag}
      />

      {/* Right Slide-Over Panel */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-rose-200 flex flex-col animate-in slide-in-from-right duration-250">
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#500724] via-[#881337] to-[#9f1239] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4 text-amber-200" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg leading-tight">Your Couture Bag</h2>
              <p className="text-[11px] text-rose-100">
                {cartCount} {cartCount === 1 ? 'creation' : 'creations'} selected
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeMiniBag}
            aria-label="Close bag drawer"
            className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress Strip */}
        <div className="px-6 py-3.5 bg-[#faf8f6] border-b border-rose-100 space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-slate-700">
            <span className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#881337]" />
              {remainingForFreeShipping > 0 ? (
                <>
                  Add <strong className="text-[#881337]">₹{remainingForFreeShipping.toLocaleString('en-IN')}</strong> for FREE insured express shipping
                </>
              ) : (
                <span className="text-emerald-700 font-semibold">
                  Complimentary Insured Express Shipping Unlocked!
                </span>
              )}
            </span>
            <span className="text-[11px] font-bold text-[#881337]">{freeShippingProgress}%</span>
          </div>
          <div className="h-2 rounded-full bg-rose-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                remainingForFreeShipping === 0
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-[#881337] to-amber-500'
              }`}
              style={{ width: `${items.length === 0 ? 0 : freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Guest Notice inside Drawer */}
        {!isAuthenticated && items.length > 0 && (
          <div className="mx-6 mt-3 px-3.5 py-2.5 rounded-2xl bg-amber-50/90 border border-amber-200 text-[11px] text-slate-700 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#881337] flex-shrink-0" />
            <span>
              <strong>Guest Bag Active:</strong> Auto-merges when you sign in or continue with Google.
            </span>
          </div>
        )}

        {/* Items List */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 text-[#881337] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <p className="font-serif font-bold text-slate-900 text-base">
                Your couture bag is empty
              </p>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Tap Add to Cart on any creation to inspect its live total and express shipping status here.
              </p>
            </div>
          ) : (
            items.map((item) => {
              const busy = busyProductId === item.productId;
              return (
                <div
                  key={item.productId}
                  className="flex gap-3.5 p-3 rounded-2xl border border-rose-100 bg-white shadow-xs"
                >
                  <Link
                    to={`/products/${item.productId}`}
                    onClick={closeMiniBag}
                    className="w-16 h-20 rounded-xl overflow-hidden bg-slate-100 border border-rose-100 flex-shrink-0"
                  >
                    <img
                      src={item.firstImageUrl || '/images/sarees/banarasi-emerald.jpg'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/products/${item.productId}`}
                          onClick={closeMiniBag}
                          className="font-serif font-bold text-xs sm:text-sm text-slate-900 hover:text-[#881337] line-clamp-2 leading-snug"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleQtyChange(item.productId, 0)}
                          aria-label={`Remove ${item.name}`}
                          className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {item.customizationNote && (
                        <p className="mt-1 text-[10px] font-medium text-[#881337] bg-rose-50 px-2 py-0.5 rounded-md inline-block max-w-full truncate">
                          Note: {item.customizationNote}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-rose-200 rounded-xl bg-rose-50/40 overflow-hidden">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleQtyChange(item.productId, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="p-1.5 text-slate-700 hover:bg-rose-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-slate-900 select-none">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={busy || item.quantity >= item.stock}
                          onClick={() => handleQtyChange(item.productId, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="p-1.5 text-slate-700 hover:bg-rose-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="font-serif font-bold text-sm text-[#881337]">
                        ₹{Number(item.itemTotal).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="p-6 border-t border-rose-100 bg-[#faf8f6] space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">
                  ₹{subtotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>White-Glove Shipping</span>
                <span className={shipping === 0 ? 'font-bold text-emerald-700' : 'font-semibold'}>
                  {shipping === 0 ? 'FREE' : `₹${shipping.toLocaleString('en-IN')}`}
                </span>
              </div>
              <div className="pt-2 border-t border-rose-200/70 flex justify-between items-baseline">
                <span className="font-serif font-bold text-sm text-slate-900">Estimated Total</span>
                <span className="font-serif font-extrabold text-xl text-[#881337]">
                  ₹{total.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              {isAuthenticated ? (
                <Link
                  to="/checkout"
                  onClick={closeMiniBag}
                  className="w-full btn-maroon-solid py-3.5 rounded-2xl text-xs sm:text-sm font-semibold shadow-lg shadow-rose-950/20 flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4 text-amber-200" />
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <Link
                  to="/login"
                  state={{
                    from: '/checkout',
                    message:
                      'Sign in with your account or Google to sync your Guest Bag and proceed to checkout.',
                  }}
                  onClick={closeMiniBag}
                  className="w-full btn-maroon-solid py-3.5 rounded-2xl text-xs sm:text-sm font-semibold shadow-lg shadow-rose-950/20 flex items-center justify-center gap-2"
                >
                  <Lock className="w-4 h-4 text-amber-200" />
                  <span>Sign In to Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}

              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/cart"
                  onClick={closeMiniBag}
                  className="py-2.5 px-3 rounded-xl border border-rose-200 bg-white text-center text-xs font-semibold text-[#881337] hover:bg-rose-50 transition-colors"
                >
                  View Full Bag
                </Link>
                <button
                  type="button"
                  onClick={closeMiniBag}
                  className="py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
