import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Heart,
  Maximize2,
  Minus,
  Plus,
  RefreshCw,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Truck,
  X,
  ZoomIn,
  Bell,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { NotifyMeModal } from '@/components/common/NotifyMeModal';
import { RecentlyViewedRail } from '@/components/common/RecentlyViewedRail';
import { buildSnapshotFromProduct } from '@/services/guestCartService';
import { recordRecentlyViewed } from '@/services/recentlyViewedService';
import { getTrackedStockAlertProductIds } from '@/services/stockAlertService';
import {
  productService,
  ProductDTO,
  ProductReviewsSummaryDTO,
} from '@/services/productService';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

function deriveProvenance(product: ProductDTO): { region: string; weave: string; care: string[] } {
  const hay = `${product.name} ${product.categoryName}`.toLowerCase();
  if (hay.includes('banarasi') || hay.includes('varanasi')) {
    return {
      region: 'Varanasi Heritage Looms, Uttar Pradesh',
      weave: 'Handwoven Pit-Loom Katan Silk & Tested Zari',
      care: [
        'Dry clean only using trusted silk specialists; never machine wash or wring.',
        'Store folded inside unbleached mulmul / cotton cloth away from direct light.',
        'Refold along alternate creases every 3–4 months so zari embroidery retains lustre.',
      ],
    };
  }
  if (hay.includes('patola')) {
    return {
      region: 'Patan Master Atelier, Gujarat',
      weave: 'Double-Ikat Resist-Dyed Heritage Silk',
      care: [
        'Dry clean only; avoid harsh stain removers or bleach on natural vegetable dyes.',
        'Steam on reverse side under a protective muslin cloth at low silk temperature.',
        'Keep separated with acid-free tissue paper away from dampness.',
      ],
    };
  }
  if (hay.includes('paithani')) {
    return {
      region: 'Yeola Cooperative Weavers, Maharashtra',
      weave: 'Handwoven Tapestry Weave & Zari Pallu',
      care: [
        'Dry clean strictly; avoid direct spray of perfumes onto zari threads.',
        'Wrap in pure white cotton fabric rather than plastic garment covers.',
        'Air briefly in shaded indoor light after each festive wear.',
      ],
    };
  }
  if (hay.includes('muga')) {
    return {
      region: 'Sualkuchi Silk Cluster, Assam',
      weave: 'GI-Tagged Golden Muga & Kingkhap Zari',
      care: [
        'Dry clean recommended for embroidered borders; shade dry flat only.',
        'Store in breathable cotton wraps to preserve natural golden sheen.',
        'Iron at low silk setting over a damp pressing cloth.',
      ],
    };
  }
  if (hay.includes('kanchipuram') || hay.includes('kanjeevaram') || hay.includes('gadwal')) {
    return {
      region: 'South Indian Temple Loom Guilds',
      weave: 'Pure Mulberry Korvai / Kuttu Interlocked Weave',
      care: [
        'Professional dry clean only to protect pure gold/copper zari threads.',
        'Avoid hanging on metal hangers for long periods; fold neatly with tissue.',
        'Re-fold gently twice a year and keep silica sachets outside the wrap.',
      ],
    };
  }
  return {
    region: 'Siya Vastra Master Artisan Guild, India',
    weave: 'Small-Batch Handcrafted Couture Ensemble',
    care: [
      'Dry clean only; avoid spot-rubbing delicate zardozi, resham, or pearl accents.',
      'Store flat in a breathable cotton muslin pouch away from direct sunlight.',
      'Steam lightly from the reverse side before draping.',
    ],
  };
}

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const { addToCart, itemQuantities, openMiniBag } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductDTO[]>([]);
  const [reviewsSummary, setReviewsSummary] = useState<ProductReviewsSummaryDTO | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [adding, setAdding] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showNotifyModal, setShowNotifyModal] = useState<boolean>(false);
  const [trackedAlertIds, setTrackedAlertIds] = useState<Set<number>>(() =>
    getTrackedStockAlertProductIds()
  );

  // Gallery zoom states
  const [isZoomActive, setIsZoomActive] = useState<boolean>(false);
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);

  // Fabric & care accordion
  const [openSection, setOpenSection] = useState<'care' | 'provenance' | null>('care');

  // Blouse stitching / tailoring customization note
  const [includeTailoring, setIncludeTailoring] = useState<boolean>(false);
  const [customizationNote, setCustomizationNote] = useState<string>('');

  // Review submission & filter state
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [deletingReviewId, setDeletingReviewId] = useState<number | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [verifiedOnlyFilter, setVerifiedOnlyFilter] = useState<boolean>(false);

  useEffect(() => {
    const productId = Number(id);
    if (!id || Number.isNaN(productId)) {
      setError('Invalid product identifier.');
      setLoading(false);
      return;
    }

    let mounted = true;
    if (!window.location.hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    }
    setLoading(true);
    setError(null);
    setSelectedImageIdx(0);
    setQuantity(1);
    setIsZoomActive(false);
    setIsLightboxOpen(false);
    setReviewError(null);
    setReviewSuccess(null);

    Promise.all([
      productService.getProductById(productId),
      productService.getProductReviews(productId).catch(() => null),
    ])
      .then(async ([prod, revSummary]) => {
        if (!mounted) return;
        setProduct(prod);
        recordRecentlyViewed(prod);
        if (revSummary) {
          setReviewsSummary(revSummary);
          if (revSummary.currentUserReview) {
            setReviewRating(revSummary.currentUserReview.rating);
            setReviewTitle(revSummary.currentUserReview.title || '');
            setReviewComment(revSummary.currentUserReview.comment || '');
          }
        }
        try {
          const allInCat = await productService.getProducts({ categoryId: prod.categoryId });
          if (mounted) {
            setRelatedProducts(allInCat.filter((p) => p.id !== prod.id).slice(0, 4));
          }
        } catch {
          // Ignore optional related fetch errors
        }
      })
      .catch((err: { message?: string }) => {
        if (mounted) setError(err.message || 'Creation not found.');
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
        if (window.location.hash === '#patron-reviews') {
          window.setTimeout(() => {
            document.getElementById('patron-reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 80);
        }
      });

    return () => {
      mounted = false;
    };
  }, [id, isAuthenticated]);

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleAdd = async () => {
    if (!product) return;
    setAdding(true);
    try {
      const noteToSave = includeTailoring ? customizationNote.trim() : undefined;
      await addToCart(product.id, quantity, noteToSave, buildSnapshotFromProduct(product));
      openMiniBag?.();
      setToast(`Added ${quantity} × "${product.name}" to your bag.`);
      setTimeout(() => setToast(null), 3200);
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setToast(apiErr.message || 'Could not add item to bag.');
      setTimeout(() => setToast(null), 3500);
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Sign in to save items to your wishlist' } });
      return;
    }
    try {
      const favorited = await toggleWishlist(product.id);
      setToast(favorited ? 'Saved to your Privé Wishlist.' : 'Removed from your Privé Wishlist.');
      setTimeout(() => setToast(null), 2500);
    } catch {
      // Ignore transient errors
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Sign in to submit a product review' } });
      return;
    }
    if (!reviewComment.trim()) {
      setReviewError('Please write a short review comment.');
      return;
    }

    setSubmittingReview(true);
    setReviewError(null);
    setReviewSuccess(null);
    try {
      const updated = await productService.submitProductReview(product.id, {
        rating: reviewRating,
        title: reviewTitle.trim() || undefined,
        comment: reviewComment.trim(),
      });
      setReviewsSummary(updated);
      setReviewSuccess(
        reviewsSummary?.currentUserReview
          ? 'Your review has been updated cleanly.'
          : 'Thank you! Your review has been published.'
      );
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setReviewError(apiErr.message || 'Could not submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (!product) return;
    setDeletingReviewId(reviewId);
    setReviewError(null);
    setReviewSuccess(null);
    try {
      const updated = await productService.deleteProductReview(product.id, reviewId);
      setReviewsSummary(updated);
      if (!updated.currentUserReview) {
        setReviewRating(5);
        setReviewTitle('');
        setReviewComment('');
      }
      setReviewSuccess('Review removed.');
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setReviewError(apiErr.message || 'Could not remove review.');
    } finally {
      setDeletingReviewId(null);
    }
  };

  const images =
    product?.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : ['/images/sarees/banarasi-emerald.jpg'];

  const activeImage = images[selectedImageIdx] || images[0];
  const isWishlisted = product ? wishlistIds.includes(product.id) : false;
  const inCartQty = product ? itemQuantities[product.id] || 0 : 0;
  const maxAddable = product ? Math.max(0, product.stock - inCartQty) : 0;
  const provenance = product ? deriveProvenance(product) : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f6] selection:bg-[#881337] selection:text-white">
      <AppHeader />

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-emerald-950/95 text-white border border-emerald-700/50 shadow-xl text-xs font-semibold"
        >
          <Check className="w-4 h-4 text-emerald-300" />
          <span>{toast}</span>
          <Link to="/cart" className="underline font-bold ml-1">
            View Bag
          </Link>
        </div>
      )}

      {/* Fullscreen Lightbox Zoom Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Enlarged product image preview"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="relative max-w-3xl w-full max-h-[90vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close zoom preview"
              className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-white text-slate-900 shadow-lg flex items-center justify-center hover:bg-rose-50 cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={activeImage}
              alt={product?.name || 'Product zoom'}
              className="max-h-[85vh] w-auto rounded-3xl object-contain shadow-2xl border border-white/20"
            />
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link
          to="/customerhome"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-900 hover:text-rose-950 transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Collection</span>
        </Link>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-6 aspect-[3/4] rounded-3xl bg-white border border-rose-100 animate-pulse" />
            <div className="lg:col-span-6 h-96 rounded-3xl bg-white border border-rose-100 animate-pulse" />
          </div>
        ) : error || !product ? (
          <div className="bg-white rounded-3xl border border-rose-100 p-12 text-center shadow-sm space-y-4">
            <h1 className="text-2xl font-serif font-bold text-slate-900">Creation Unavailable</h1>
            <p className="text-sm text-slate-500">{error || 'This product could not be found.'}</p>
            <Link
              to="/customerhome"
              className="btn-maroon-solid inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-semibold"
            >
              Return to Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left: Gallery with Interactive Hover/Click Zoom */}
              <div className="lg:col-span-6 space-y-4">
                <div
                  className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-white border border-rose-100 shadow-lg cursor-zoom-in group"
                  onMouseEnter={() => setIsZoomActive(true)}
                  onMouseLeave={() => setIsZoomActive(false)}
                  onMouseMove={handleImageMouseMove}
                  onClick={() => setIsLightboxOpen(true)}
                >
                  <img
                    src={activeImage}
                    alt={product.name}
                    style={{
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }}
                    className={`w-full h-full object-cover transition-transform duration-200 ${
                      isZoomActive ? 'scale-[1.75]' : 'scale-100'
                    }`}
                  />

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsLightboxOpen(true);
                    }}
                    aria-label="Expand full screen zoom"
                    className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-xs font-semibold text-slate-800 shadow-md border border-rose-100 hover:bg-white cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5 text-[#881337]" />
                    <span>Hover or Click to Zoom</span>
                    <Maximize2 className="w-3 h-3 text-slate-500" />
                  </button>
                </div>

                {images.length > 1 && (
                  <div className="flex gap-3 overflow-x-auto pb-1">
                    {images.map((url, idx) => (
                      <button
                        key={url + idx}
                        type="button"
                        onClick={() => setSelectedImageIdx(idx)}
                        className={`w-20 h-24 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                          selectedImageIdx === idx
                            ? 'border-[#881337] scale-105'
                            : 'border-rose-100 opacity-70'
                        }`}
                      >
                        <img
                          src={url}
                          alt={`${product.name} view ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Details, Blouse Customization Notes, Provenance & Care */}
              <div className="lg:col-span-6 bg-white rounded-3xl border border-rose-100 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#881337] text-white text-[11px] font-bold">
                      {product.categoryName}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-[#881337] border border-rose-200 text-[11px] font-bold">
                      <Sparkles className="w-3 h-3" />
                      Siya Vastra Atelier
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                      <ShieldCheck className="w-3 h-3" />
                      Silk Mark Certified
                    </span>
                    {reviewsSummary && reviewsSummary.reviewCount > 0 && (
                      <a
                        href="#patron-reviews"
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-bold hover:bg-amber-100 transition-colors"
                      >
                        <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                        <span>
                          {reviewsSummary.averageRating.toFixed(1)} ({reviewsSummary.reviewCount} review
                          {reviewsSummary.reviewCount === 1 ? '' : 's'})
                        </span>
                      </a>
                    )}
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-serif font-bold text-slate-900 leading-tight">
                    {product.name}
                  </h1>
                </div>

                <div className="flex items-baseline justify-between border-y border-rose-100 py-4">
                  <div>
                    <span className="text-3xl font-serif font-extrabold text-[#881337]">
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Inclusive of GST & insured express delivery
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-block text-xs font-bold px-3 py-1 rounded-full ${
                        product.stock > 0
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                      }`}
                    >
                      {product.stock > 0 ? `${product.stock} in stock` : 'Sold Out'}
                    </span>
                    {inCartQty > 0 && (
                      <p className="text-[11px] text-[#881337] font-semibold mt-1">
                        {inCartQty} currently in your bag
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Artisanal Description
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {product.description ||
                      'Handcrafted on heirloom looms using pure silk and tested zari for festive and bridal occasions.'}
                  </p>
                </div>

                {/* Optional Blouse Stitching & Tailoring Customization */}
                <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-4 space-y-3">
                  <label className="flex items-center justify-between gap-3 cursor-pointer">
                    <div className="flex items-center gap-2.5">
                      <Scissors className="w-4 h-4 text-[#881337]" />
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">
                          Bespoke Blouse Stitching & Fall-Pico Notes
                        </span>
                        <span className="text-[11px] text-slate-500">
                          Optional tailoring instructions attached to your bag & order
                        </span>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={includeTailoring}
                      onChange={(e) => setIncludeTailoring(e.target.checked)}
                      className="w-4 h-4 accent-[#881337] cursor-pointer"
                    />
                  </label>

                  {includeTailoring && (
                    <div className="space-y-2.5 pt-1">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          'Complimentary Fall & Pico',
                          'Unstitched Blouse Piece',
                          'Size M (36") + Boat Neck Blouse',
                          'Custom Size — Call Me for Fit',
                        ].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setCustomizationNote(preset)}
                            className="px-2.5 py-1 rounded-full bg-white border border-rose-200 text-[11px] font-semibold text-[#881337] hover:bg-rose-100 cursor-pointer"
                          >
                            + {preset}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={customizationNote}
                        onChange={(e) => setCustomizationNote(e.target.value)}
                        placeholder="e.g., Fall & pico finished, Blouse chest 36 in, elbow sleeves, sweet-heart neckline..."
                        aria-label="Blouse stitching customization note"
                        className="w-full px-3 py-2 rounded-xl border border-rose-200 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
                      />
                    </div>
                  )}
                </div>

                {/* Quantity + Action Buttons */}
                <div className="space-y-3 pt-1">
                  {isAdmin ? (
                    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <ShieldCheck className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-amber-950">
                            Administrator Preview Mode
                          </p>
                          <p className="text-xs text-amber-800 mt-0.5">
                            Ordering and shopping bag actions are disabled for Administrator accounts.
                          </p>
                        </div>
                      </div>
                      <Link
                        to="/admin/dashboard"
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#881337] hover:bg-[#6d0f2b] text-white text-xs font-semibold shadow-sm whitespace-nowrap transition-colors"
                      >
                        <span>Return to Admin Dashboard</span>
                      </Link>
                    </div>
                  ) : (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center border border-rose-200 rounded-2xl bg-rose-50/40 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        className="p-3 text-slate-700 hover:bg-rose-100 disabled:opacity-40 cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 text-sm font-bold text-slate-900 select-none">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(Math.max(1, maxAddable), q + 1))}
                        disabled={quantity >= maxAddable || product.stock <= 0}
                        className="p-3 text-slate-700 hover:bg-rose-100 disabled:opacity-40 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    {product.stock <= 0 ? (
                      <button
                        type="button"
                        onClick={() => setShowNotifyModal(true)}
                        className={`flex-1 py-3.5 px-6 rounded-2xl text-sm font-semibold shadow-sm flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                          trackedAlertIds.has(product.id)
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-rose-50 text-[#881337] border-rose-300 hover:bg-rose-100'
                        }`}
                      >
                        <Bell className="w-4 h-4" />
                        <span>
                          {trackedAlertIds.has(product.id)
                            ? 'Back-in-Stock Alert Active'
                            : 'Notify Me When Back in Stock'}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={adding || maxAddable <= 0}
                        onClick={handleAdd}
                        className="flex-1 btn-maroon-solid py-3.5 px-6 rounded-2xl text-sm font-semibold shadow-lg shadow-rose-950/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                      >
                        {adding ? (
                          <RefreshCw className="w-4 h-4 animate-spin" />
                        ) : (
                          <ShoppingBag className="w-4 h-4" />
                        )}
                        <span>
                          {maxAddable <= 0
                            ? 'Maximum Stock in Bag'
                            : adding
                            ? 'Adding...'
                            : `Add ${quantity} to Shopping Bag`}
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleWishlist}
                      aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                      className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isWishlisted
                          ? 'bg-rose-50 border-rose-300 text-red-600'
                          : 'bg-white border-rose-200 text-slate-600 hover:border-rose-300 hover:text-red-500'
                      }`}
                    >
                      <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
                    </button>
                  </div>
                  )}
                </div>

                {/* Fabric Care & Weave Provenance Accordions */}
                {provenance && (
                  <div className="divide-y divide-rose-100 border border-rose-100 rounded-2xl overflow-hidden bg-[#faf8f6]/70">
                    <div>
                      <button
                        type="button"
                        onClick={() => setOpenSection(openSection === 'provenance' ? null : 'provenance')}
                        className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-800 hover:bg-rose-50/50 cursor-pointer"
                      >
                        <span>Weave Provenance & Craft Origin</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#881337] transition-transform ${
                            openSection === 'provenance' ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {openSection === 'provenance' && (
                        <div className="px-4 pb-3.5 text-xs text-slate-600 space-y-1">
                          <p>
                            <strong>Origin Guild:</strong> {provenance.region}
                          </p>
                          <p>
                            <strong>Technique:</strong> {provenance.weave}
                          </p>
                          <p>
                            <strong>Certification:</strong> Genuine Silk Mark India tag & artisan loom card included.
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => setOpenSection(openSection === 'care' ? null : 'care')}
                        className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-800 hover:bg-rose-50/50 cursor-pointer"
                      >
                        <span>Fabric & Zari Care Instructions</span>
                        <ChevronDown
                          className={`w-4 h-4 text-[#881337] transition-transform ${
                            openSection === 'care' ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {openSection === 'care' && (
                        <ul className="px-4 pb-3.5 text-xs text-slate-600 list-disc pl-8 space-y-1">
                          {provenance.care.map((tip) => (
                            <li key={tip}>{tip}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}

                {/* Craft & Service Guarantees */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs text-slate-600">
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#faf8f6] border border-rose-100/70">
                    <Scissors className="w-4 h-4 text-[#881337] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-800">Complimentary Fall & Pico</p>
                      <p className="text-[11px] text-slate-500">Finished cleanly by atelier tailors</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#faf8f6] border border-rose-100/70">
                    <Truck className="w-4 h-4 text-[#881337] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-800">Insured Express Dispatch</p>
                      <p className="text-[11px] text-slate-500">Complimentary white-glove delivery over ₹5,000</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Verified-Buyer Reviews & Star Ratings */}
            <section
              id="patron-reviews"
              className="pt-10 border-t border-rose-200/60 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-5 bg-white rounded-3xl border border-rose-100 p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-[#881337]">
                      Patron Feedback
                    </span>
                    <h2 className="text-2xl font-serif font-bold text-slate-900">
                      Reviews & Star Ratings
                    </h2>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 justify-end text-2xl font-serif font-extrabold text-[#881337]">
                      <span>
                        {reviewsSummary && reviewsSummary.reviewCount > 0
                          ? reviewsSummary.averageRating.toFixed(1)
                          : '—'}
                      </span>
                      <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {reviewsSummary?.reviewCount || 0} total · {reviewsSummary?.verifiedCount || 0} verified buyers
                    </p>
                  </div>
                </div>

                {/* 5-to-1 Star Distribution Histogram */}
                {reviewsSummary && reviewsSummary.reviewCount > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-rose-100/80">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count =
                        reviewsSummary.ratingBreakdown?.[star] ??
                        reviewsSummary.reviews.filter((r) => r.rating === star).length;
                      const pct =
                        reviewsSummary.reviewCount > 0
                          ? Math.round((count / reviewsSummary.reviewCount) * 100)
                          : 0;
                      const isActive = starFilter === star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setStarFilter((prev) => (prev === star ? null : star))}
                          aria-label={`Filter ${star} star reviews (${count})`}
                          className={`w-full flex items-center gap-2.5 text-xs py-1 px-2 rounded-xl transition-colors cursor-pointer ${
                            isActive ? 'bg-rose-50 ring-1 ring-[#881337]/30' : 'hover:bg-rose-50/50'
                          }`}
                        >
                          <span className="w-8 font-bold text-slate-700 flex items-center gap-0.5">
                            {star}
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          </span>
                          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#881337] rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="w-8 text-right text-[11px] font-semibold text-slate-500">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <form onSubmit={handleReviewSubmit} className="space-y-3 pt-3 border-t border-rose-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-700 block">
                        {reviewsSummary?.currentUserReview ? 'Update Your Rating' : 'Your Rating'}
                      </span>
                      <span className="text-[10px] font-semibold text-amber-700">
                        {['', 'Needs Attention', 'Fair', 'Good Weave', 'Very Good', 'Exquisite Heirloom'][
                          reviewRating
                        ]}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Rate ${star} stars`}
                          className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= reviewRating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {reviewsSummary?.currentUserPurchased && (
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verified Buyer for this creation</span>
                    </div>
                  )}

                  <input
                    type="text"
                    maxLength={120}
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Headline (e.g., Exquisite Zari & Rich Drape)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
                  />

                  <textarea
                    rows={3}
                    maxLength={1500}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share how the silk texture, fall, and craftsmanship felt in person..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
                  />

                  {reviewError && <p className="text-xs font-semibold text-red-700">{reviewError}</p>}
                  {reviewSuccess && <p className="text-xs font-semibold text-emerald-700">{reviewSuccess}</p>}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full btn-maroon-solid py-3 rounded-2xl text-xs font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {submittingReview
                      ? 'Saving Review...'
                      : !isAuthenticated
                      ? 'Sign In to Review'
                      : reviewsSummary?.currentUserReview
                      ? 'Update Review'
                      : 'Publish Review'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 space-y-4">
                {reviewsSummary && reviewsSummary.reviews.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-rose-100 px-4 py-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setStarFilter(null);
                          setVerifiedOnlyFilter(false);
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          starFilter === null && !verifiedOnlyFilter
                            ? 'bg-[#881337] text-white'
                            : 'bg-rose-50 text-slate-700 hover:bg-rose-100'
                        }`}
                      >
                        All ({reviewsSummary.reviews.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setVerifiedOnlyFilter((v) => !v)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                          verifiedOnlyFilter
                            ? 'bg-emerald-700 text-white'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verified Buyers ({reviewsSummary.verifiedCount})</span>
                      </button>
                      {starFilter !== null && (
                        <button
                          type="button"
                          onClick={() => setStarFilter(null)}
                          className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{starFilter}★ Only</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {(() => {
                  const visibleReviews = (reviewsSummary?.reviews || []).filter((rev) => {
                    if (starFilter !== null && rev.rating !== starFilter) return false;
                    if (verifiedOnlyFilter && !rev.verifiedPurchase) return false;
                    return true;
                  });

                  if (!reviewsSummary || reviewsSummary.reviews.length === 0) {
                    return (
                      <div className="bg-white rounded-3xl border border-rose-100 p-10 text-center space-y-2">
                        <Star className="w-8 h-8 text-amber-300 mx-auto" />
                        <h3 className="text-base font-serif font-bold text-slate-900">
                          Be the first patron to review this creation
                        </h3>
                        <p className="text-xs text-slate-500">
                          Orders paid cleanly automatically unlock a Verified Buyer badge next to your review.
                        </p>
                      </div>
                    );
                  }

                  if (visibleReviews.length === 0) {
                    return (
                      <div className="bg-white rounded-3xl border border-rose-100 p-8 text-center space-y-2">
                        <p className="text-sm font-semibold text-slate-700">
                          No reviews match the selected star or verification filter.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setStarFilter(null);
                            setVerifiedOnlyFilter(false);
                          }}
                          className="text-xs font-bold text-[#881337] underline cursor-pointer"
                        >
                          Show all {reviewsSummary.reviews.length} reviews
                        </button>
                      </div>
                    );
                  }

                  return visibleReviews.map((rev) => {
                    const initial = (rev.authorName || 'S').trim().charAt(0).toUpperCase();
                    return (
                      <article
                        key={rev.id}
                        className="bg-white rounded-3xl border border-rose-100 p-5 shadow-sm space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-full bg-rose-100 text-[#881337] text-xs font-serif font-bold flex items-center justify-center flex-shrink-0">
                              {initial}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-slate-900">{rev.authorName}</span>
                              {rev.verifiedPurchase && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Verified Buyer
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`w-3.5 h-3.5 ${
                                    s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                                  }`}
                                />
                              ))}
                            </div>
                            {rev.canDelete && (
                              <button
                                type="button"
                                disabled={deletingReviewId === rev.id}
                                onClick={() => handleDeleteReview(rev.id)}
                                aria-label="Delete review"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer disabled:opacity-40"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        {rev.title && (
                          <h4 className="text-sm font-serif font-bold text-slate-800">{rev.title}</h4>
                        )}
                        <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                        <p className="text-[10px] text-slate-400">
                          {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </p>
                      </article>
                    );
                  });
                })()}
              </div>
            </section>

            {/* Complete the Look Pairing Strip */}
            {relatedProducts.length > 0 && (
              <section className="rounded-3xl quiet-luxury-sandstone border gold-hairline p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#881337]">
                      Stylist Recommendation
                    </span>
                    <h2 className="text-xl font-serif font-bold text-slate-900">
                      Complete the <em className="italic text-[#881337]">Look</em>
                    </h2>
                  </div>
                  <Link
                    to="/customerhome?audience=UNISEX#product-catalog"
                    className="text-xs font-bold text-[#881337] hover:underline"
                  >
                    Explore Artisan Stoles &amp; Drapes →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {relatedProducts.slice(0, 2).map((pair) => (
                    <Link
                      key={`pair-${pair.id}`}
                      to={`/products/${pair.id}`}
                      className="flex items-center gap-3.5 rounded-2xl bg-white p-3 border gold-hairline hover:shadow-md transition-all"
                    >
                      <img
                        src={pair.imageUrls?.[0] || '/images/couture/kani-pashmina-shawl.jpg'}
                        alt={pair.name}
                        className="w-16 h-20 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase text-amber-700">
                          Pair With
                        </span>
                        <h3 className="text-sm font-serif font-bold text-slate-900 truncate">
                          {pair.name}
                        </h3>
                        <p className="text-xs font-bold text-[#881337] mt-0.5">
                          ₹{Number(pair.price).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Related Creations */}
            {relatedProducts.length > 0 && (
              <section className="pt-8 border-t border-rose-200/60 space-y-6">
                <h2 className="text-2xl font-serif font-bold text-slate-900">
                  More in <span className="text-[#881337]">{product.categoryName}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {relatedProducts.map((rel) => (
                    <Link
                      key={rel.id}
                      to={`/products/${rel.id}`}
                      className="bg-white rounded-3xl p-3 border border-rose-100 shadow-sm hover:shadow-lg transition-all group"
                    >
                      <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100 mb-3">
                        <img
                          src={rel.imageUrls?.[0] || '/images/sarees/banarasi-emerald.jpg'}
                          alt={rel.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <h3 className="font-serif font-bold text-slate-900 text-sm line-clamp-1 group-hover:text-[#881337]">
                        {rel.name}
                      </h3>
                      <p className="text-sm font-serif font-bold text-[#881337] mt-1">
                        ₹{Number(rel.price).toLocaleString('en-IN')}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {/* Recently Viewed Couture Strip */}
            <div className="-mx-4 sm:-mx-6 lg:-mx-8 border-t border-rose-200/60">
              <RecentlyViewedRail
                excludeProductId={product.id}
                title="Recently Viewed Couture"
              />
            </div>
          </div>
        )}
      </main>

      <NotifyMeModal
        product={showNotifyModal && product ? product : null}
        defaultEmail={user?.email || ''}
        defaultName={user?.fullName || user?.username || ''}
        onClose={() => setShowNotifyModal(false)}
        onSubscribed={(_, msg) => {
          setTrackedAlertIds(getTrackedStockAlertProductIds());
          setToast(msg);
          setTimeout(() => setToast(null), 4000);
        }}
      />

      <SiteFooter />

      {/* Sticky Mobile Buy Bar */}
      {!isAdmin && product && product.stock > 0 && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#fcfaf7]/95 backdrop-blur-md border-t gold-hairline px-4 py-3 flex items-center justify-between gap-3 shadow-2xl">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              Atelier Price
            </span>
            <span className="text-base font-serif font-extrabold text-[#881337]">
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
          </div>
          <button
            type="button"
            disabled={adding || maxAddable <= 0}
            onClick={handleAdd}
            className="flex-1 max-w-[200px] btn-maroon-solid py-2.5 px-4 rounded-xl text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer"
          >
            {adding ? 'Adding...' : 'Add to Bag'}
          </button>
        </div>
      )}
    </div>
  );
};
