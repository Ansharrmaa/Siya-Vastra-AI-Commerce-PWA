import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  Truck,
  Sparkles,
  RefreshCw,
  ArrowLeft,
  Lock,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { LiveLocationControl } from '@/components/common/LiveLocationControl';
import { PinServiceabilityWidget } from '@/components/common/PinServiceabilityWidget';
import { CouponBox } from '@/components/common/CouponBox';
import { cartService } from '@/services/cartService';
import {
  addGuestItem,
  buildGuestCartDTO,
  buildSnapshotFromProduct,
  getGuestItems,
  removeGuestItem,
  updateGuestItemQuantity,
} from '@/services/guestCartService';
import { couponService, CouponEvaluationDTO } from '@/services/couponService';
import { productService, ProductDTO } from '@/services/productService';
import { LiveDeliveryLocation, locationService } from '@/services/locationService';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { CartDTO } from '@/types/cart';

export const CartPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const { refreshCartCount, isMergingGuestCart = false } = useCart();

  const [cart, setCart] = useState<CartDTO | null>(null);
  const [suggestedSarees, setSuggestedSarees] = useState<ProductDTO[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponEvaluationDTO | null>(null);
  const [liveLocation, setLiveLocation] = useState<LiveDeliveryLocation | null>(() =>
    locationService.getSavedLocation()
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [addingSuggestedId, setAddingSuggestedId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const syncCouponForCart = async (nextCart: CartDTO | null) => {
    if (!isAuthenticated) {
      setAppliedCoupon(null);
      return;
    }
    const savedCode = appliedCoupon?.code || couponService.getSavedCode();
    if (!savedCode || !nextCart || nextCart.items.length === 0) {
      setAppliedCoupon(null);
      return;
    }
    try {
      const evalRes = await couponService.validateCoupon(savedCode);
      setAppliedCoupon(evalRes);
    } catch {
      couponService.clearSavedCode();
      setAppliedCoupon(null);
    }
  };

  // Load cart and curated unique sarees on page mount
  const loadCart = async () => {
    try {
      setErrorMessage(null);
      const catalogProducts = await productService.getProducts().catch(() => [] as ProductDTO[]);
      const richSarees = catalogProducts.filter((p) =>
        /saree|banarasi|patola|paithani|muga|gadwal|kanchipuram|kanjeevaram|drape/i.test(
          `${p.name} ${p.categoryName}`
        )
      );
      setSuggestedSarees(richSarees.length > 0 ? richSarees : catalogProducts.slice(0, 6));

      if (!isAuthenticated) {
        const guestCart = buildGuestCartDTO(catalogProducts);
        setCart(guestCart);
        setAppliedCoupon(null);
        return;
      }

      if (getGuestItems().length > 0) {
        await refreshCartCount();
      }

      const cartData = await cartService.getCart();
      setCart(cartData);
      await syncCouponForCart(cartData);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setErrorMessage(error.message || 'Unable to load cart. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      setIsLoading(false);
      return;
    }
    if (!isMergingGuestCart) {
      loadCart();
    }
  }, [isAuthenticated, isAdmin, isMergingGuestCart]);

  // Handle quantity changes (+ and -)
  const handleUpdateQuantity = async (productId: number, currentQuantity: number, delta: number) => {
    const newQuantity = currentQuantity + delta;
    setUpdatingId(productId);
    setErrorMessage(null);

    try {
      if (!isAuthenticated) {
        updateGuestItemQuantity(productId, newQuantity);
        const guestCart = buildGuestCartDTO(suggestedSarees);
        setCart(guestCart);
        await refreshCartCount();
        return;
      }

      const updatedCart = await cartService.updateCart(productId, newQuantity);
      setCart(updatedCart);
      await Promise.all([refreshCartCount(), syncCouponForCart(updatedCart)]);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setErrorMessage(error.message || 'Failed to update quantity');
    } finally {
      setUpdatingId(null);
    }
  };

  // Add curated saree directly from cart recommendations
  const handleQuickAddSaree = async (productId: number) => {
    setAddingSuggestedId(productId);
    setErrorMessage(null);
    try {
      if (!isAuthenticated) {
        const product = suggestedSarees.find((p) => p.id === productId);
        addGuestItem(
          productId,
          1,
          undefined,
          product ? buildSnapshotFromProduct(product) : undefined
        );
        const guestCart = buildGuestCartDTO(suggestedSarees);
        setCart(guestCart);
        await refreshCartCount();
        return;
      }

      const updatedCart = await cartService.addToCart(productId, 1);
      setCart(updatedCart);
      await Promise.all([refreshCartCount(), syncCouponForCart(updatedCart)]);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setErrorMessage(error.message || 'Unable to add saree to bag.');
    } finally {
      setAddingSuggestedId(null);
    }
  };

  // Handle remove item
  const handleRemoveItem = async (productId: number) => {
    setUpdatingId(productId);
    setErrorMessage(null);

    try {
      if (!isAuthenticated) {
        removeGuestItem(productId);
        const guestCart = buildGuestCartDTO(suggestedSarees);
        setCart(guestCart);
        await refreshCartCount();
        return;
      }

      const updatedCart = await cartService.removeFromCart(productId);
      setCart(updatedCart);
      await Promise.all([refreshCartCount(), syncCouponForCart(updatedCart)]);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setErrorMessage(error.message || 'Failed to remove item');
    } finally {
      setUpdatingId(null);
    }
  };

  if (isAdmin) {
    return (
      <div className="min-h-screen flex flex-col bg-[#faf8f6]">
        <AppHeader />
        <main className="flex-1 py-16 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto w-full flex items-center justify-center">
          <div className="w-full rounded-3xl bg-white border border-amber-200 p-8 sm:p-10 text-center shadow-sm space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto text-amber-800">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
                Administrator Ordering Disabled
              </h1>
              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Administrator accounts manage inventory, orders, and concierge support and cannot maintain a customer shopping bag or place orders.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/admin/dashboard"
                className="btn-maroon-solid inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold shadow-md"
              >
                <span>Return to Admin Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/customerhome"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl border border-rose-200 text-xs sm:text-sm font-semibold text-rose-900 hover:bg-rose-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Preview Storefront</span>
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f6] selection:bg-maroon-800 selection:text-white">
      {/* 1. Shared App Header */}
      <AppHeader />

      {/* Main Content Area */}
      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Navigation Breadcrumb / Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link
              to="/customerhome"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-900 hover:text-rose-950 transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Storefront</span>
            </Link>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight">
              Your Luxury Shopping Bag
            </h1>
          </div>
          {cart && cart.items.length > 0 && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-maroon-900 text-xs font-semibold">
              <Sparkles className="w-4 h-4 text-rose-700" />
              <span>{cart.summary.totalProducts} Haute Couture Item{cart.summary.totalProducts > 1 ? 's' : ''}</span>
            </div>
          )}
        </div>

        {/* Error Notification */}
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm font-semibold flex items-center justify-between shadow-sm animate-in fade-in">
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-rose-700 hover:text-rose-900 underline text-xs ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-9 h-9 text-rose-900 animate-spin" />
            <p className="text-sm text-slate-500 font-medium">Loading your luxury creations...</p>
          </div>
        )}

        {/* Empty Cart View */}
        {!isLoading && (!cart || cart.items.length === 0) && (
          <div className="py-20 text-center rounded-3xl bg-white border border-rose-100 p-8 shadow-sm max-w-2xl mx-auto animate-in fade-in">
            <div className="w-20 h-20 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-4 text-[#881337]">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">
              Your Siya Vastra bag is currently empty
            </h2>
            <p className="text-slate-600 text-sm mb-8 max-w-md mx-auto leading-relaxed">
              Explore our handcrafted Banarasi silks, bespoke bridal couture, and artisanal weaves to add to your collection.
            </p>
            <Link
              to="/customerhome"
              className="btn-maroon-solid inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl text-sm font-semibold shadow-lg shadow-rose-950/25 hover:scale-[1.02] transition-all"
            >
              <span>Continue Shopping</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Populated Cart View: Items + Order Summary */}
        {!isLoading && cart && cart.items.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7-8 Columns: Cart Items List */}
            <div className="lg:col-span-8 space-y-4">
              {!isAuthenticated && (
                <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-rose-50/70 to-white px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                  <div className="flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
                    <Sparkles className="w-4 h-4 text-[#881337] mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-semibold text-[#881337]">Guest Bag Active:</span>{' '}
                      Your sarees are saved in this browser and will automatically merge into your account when you sign in.
                    </div>
                  </div>
                  <Link
                    to="/login"
                    state={{
                      from: '/cart',
                      message:
                        'Sign in with your account or Google to sync your saved bag items.',
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#881337] text-white text-xs font-semibold whitespace-nowrap hover:bg-[#9f1239] transition-colors"
                  >
                    <span>Sign In to Sync</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}

              <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-4 sm:p-6 divide-y divide-rose-100/70">
                {cart.items.map((item) => {
                  const isUpdating = updatingId === item.productId;

                  return (
                    <div
                      key={item.productId}
                      className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition-opacity"
                    >
                      {/* Image + Info */}
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 border border-rose-100 shadow-sm">
                          <img
                            src={item.firstImageUrl}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-serif font-bold text-slate-900 text-sm sm:text-base leading-snug">
                            {item.name}
                          </h3>
                          <p className="text-xs text-slate-500 font-medium">
                            Unit Price:{' '}
                            <span className="text-[#881337] font-semibold">
                              ₹{Number(item.unitPrice).toLocaleString('en-IN')}
                            </span>
                          </p>
                          <p className="text-[11px] text-emerald-700 bg-emerald-50 inline-block px-2 py-0.5 rounded font-medium">
                            In Stock ({item.stock} available)
                          </p>
                          {item.customizationNote && (
                            <p className="text-[11px] text-[#881337] bg-rose-50 border border-rose-200/70 px-2.5 py-1 rounded-lg font-medium max-w-md">
                              Tailoring Note: {item.customizationNote}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Quantity Controls + Item Total + Delete Button */}
                      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        {/* Quantity Counter */}
                        <div className="flex items-center border border-rose-200 rounded-xl bg-white shadow-sm overflow-hidden">
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleUpdateQuantity(item.productId, item.quantity, -1)}
                            className="p-2 text-slate-600 hover:text-rose-900 hover:bg-rose-50 transition-colors disabled:opacity-50 cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3.5 text-xs font-bold text-slate-800 select-none min-w-[28px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={isUpdating || item.quantity >= item.stock}
                            onClick={() => handleUpdateQuantity(item.productId, item.quantity, 1)}
                            className="p-2 text-slate-600 hover:text-rose-900 hover:bg-rose-50 transition-colors disabled:opacity-50 cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Item Total */}
                        <div className="text-right min-w-[90px]">
                          <span className="block text-xs text-slate-400">Total</span>
                          <span className="text-base font-bold font-serif text-[#881337]">
                            ₹{Number(item.itemTotal).toLocaleString('en-IN')}
                          </span>
                        </div>

                        {/* Delete Button */}
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleRemoveItem(item.productId)}
                          className="p-2 rounded-xl text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors disabled:opacity-50 cursor-pointer"
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Continue Shopping Link */}
              <div className="pt-2">
                <Link
                  to="/customerhome"
                  className="inline-flex items-center gap-2 text-xs font-bold text-rose-900 hover:text-rose-950 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Continue Shopping for More Heirlooms</span>
                </Link>
              </div>
            </div>

            {/* Right 4 Columns: Order Summary Card */}
            <div className="lg:col-span-4 sticky top-28">
              <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-6 space-y-6">
                <h2 className="text-xl font-serif font-bold text-slate-900 pb-3 border-b border-rose-100">
                  Order Summary
                </h2>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Total Products</span>
                    <span className="font-semibold text-slate-800">{cart.summary.totalProducts} units</span>
                  </div>

                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-slate-900">
                      ₹{Number(cart.summary.subtotal).toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="flex justify-between text-slate-600 items-center">
                    <div>
                      <span>White-Glove Shipping</span>
                      {Number(cart.summary.shipping) === 0 && (
                        <span className="block text-[10px] text-emerald-700 font-semibold">
                          Privé Complimentary Shipping
                        </span>
                      )}
                    </div>
                    <span className="font-semibold text-slate-900">
                      {Number(cart.summary.shipping) === 0 ? (
                        <span className="text-emerald-700 font-bold uppercase text-xs">FREE</span>
                      ) : (
                        `₹${Number(cart.summary.shipping).toLocaleString('en-IN')}`
                      )}
                    </span>
                  </div>

                  {/* Free shipping hint */}
                  {Number(cart.summary.subtotal) < 5000 && (
                    <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-amber-900">
                      Add ₹{(5000 - Number(cart.summary.subtotal)).toLocaleString('en-IN')} more to qualify for <strong>FREE luxury delivery</strong>!
                    </div>
                  )}

                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-700 font-semibold">
                      <span>Privé Discount ({appliedCoupon.code})</span>
                      <span>-₹{Number(appliedCoupon.discountAmount).toLocaleString('en-IN')}</span>
                    </div>
                  )}

                  {isAuthenticated ? (
                    <CouponBox
                      appliedCoupon={appliedCoupon}
                      onCouponChange={setAppliedCoupon}
                    />
                  ) : (
                    <div className="rounded-xl bg-rose-50/70 border border-rose-100 px-3 py-2 text-[11px] text-rose-900">
                      Sign in with your account or Google at checkout to apply Privé promo codes.
                    </div>
                  )}

                  <div className="pt-3 border-t border-rose-100 flex justify-between items-baseline">
                    <span className="text-base font-bold text-slate-900 font-serif">Grand Total</span>
                    <span className="text-2xl font-bold font-serif text-[#881337]">
                      ₹{Number(appliedCoupon ? appliedCoupon.finalTotal : cart.summary.total).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 text-right">All taxes and duties included</p>
                </div>

                {/* Delivery Location, PIN ETA & Checkout Button */}
                <div className="pt-2 border-t border-rose-100/70 space-y-3">
                  <LiveLocationControl
                    compact
                    location={liveLocation}
                    onLocationChange={setLiveLocation}
                  />
                  <PinServiceabilityWidget initialPin={liveLocation?.postalCode || ''} />
                </div>

                {isAuthenticated ? (
                  <Link
                    to="/checkout"
                    className="w-full btn-maroon-solid py-4 rounded-2xl text-sm font-semibold shadow-lg shadow-rose-950/25 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-amber-200" />
                    <span>Proceed to Checkout</span>
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    state={{
                      from: '/checkout',
                      message:
                        'Sign in with your account or Google to sync your saved bag items and proceed to checkout.',
                    }}
                    className="w-full btn-maroon-solid py-4 rounded-2xl text-sm font-semibold shadow-lg shadow-rose-950/25 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <Lock className="w-4 h-4 text-amber-200" />
                    <span>Sign In to Proceed to Checkout</span>
                  </Link>
                )}

                {/* Trust Badges */}
                <div className="pt-4 border-t border-rose-100/70 space-y-2.5 text-xs text-slate-500">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                    <span>100% Handcrafted & Silk Mark Certified</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-4 h-4 text-rose-800 flex-shrink-0" />
                    <span>Dispatched in luxury tamper-proof wooden boxes</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Curated Unique Rich Sarees Shelf */}
        {!isLoading && suggestedSarees.length > 0 && (
          <section className="mt-12 pt-8 border-t border-rose-200/60">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase text-[#881337]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Curated Heirloom Weaves
                </span>
                <h2 className="text-2xl font-serif font-bold text-slate-900 mt-0.5">
                  Add More Unique Rich Sarees to Your Bag
                </h2>
              </div>
              <Link
                to="/customerhome"
                className="text-xs font-semibold text-[#881337] hover:underline inline-flex items-center gap-1"
              >
                <span>Explore Full Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {suggestedSarees.map((saree) => {
                const existingItem = cart?.items.find((i) => i.productId === saree.id);
                const qtyInCart = existingItem?.quantity || 0;
                const isAdding = addingSuggestedId === saree.id;
                const imageUrl =
                  saree.imageUrls && saree.imageUrls.length > 0
                    ? saree.imageUrls[0]
                    : '/images/sarees/banarasi-emerald.jpg';

                return (
                  <div
                    key={saree.id}
                    className="bg-white rounded-3xl border border-rose-100 p-4 shadow-sm hover:shadow-md transition-all flex gap-4 items-center"
                  >
                    <div className="w-20 h-24 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 border border-rose-100">
                      <img
                        src={imageUrl}
                        alt={saree.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-50 text-[#881337] border border-rose-200/70">
                        {saree.categoryName}
                      </span>
                      <h3 className="font-serif font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 leading-snug">
                        {saree.name}
                      </h3>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-sm font-bold font-serif text-[#881337]">
                          ₹{Number(saree.price).toLocaleString('en-IN')}
                        </span>
                        <button
                          type="button"
                          disabled={isAdding || qtyInCart >= saree.stock || saree.stock <= 0}
                          onClick={() => handleQuickAddSaree(saree.id)}
                          className="btn-maroon-solid inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
                        >
                          {isAdding ? (
                            <RefreshCw className="w-3 h-3 animate-spin" />
                          ) : (
                            <Plus className="w-3 h-3" />
                          )}
                          <span>
                            {qtyInCart > 0 ? `Add Another (${qtyInCart})` : 'Add to Bag'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Shared Luxury Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-12 px-4 sm:px-6 lg:px-8 border-t border-rose-900/20 mt-16">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Siya Vastra Couture. All rights reserved. Handcrafted with reverence in India.</p>
          <div className="flex gap-6 text-slate-400">
            <Link to="/customerhome" className="hover:text-white transition-colors">Catalog</Link>
            <Link to="/cart" className="hover:text-white transition-colors">Shopping Bag</Link>
            <a href="#terms" className="hover:text-white transition-colors">Terms of Heritage</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
