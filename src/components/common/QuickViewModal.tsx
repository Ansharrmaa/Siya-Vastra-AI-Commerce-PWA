import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Heart,
  LayoutDashboard,
  Minus,
  Plus,
  RefreshCw,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { ProductDTO } from '@/services/productService';
import { recordRecentlyViewed } from '@/services/recentlyViewedService';
import { useAuth } from '@/context/AuthContext';

interface QuickViewModalProps {
  product: ProductDTO | null;
  inCartQty: number;
  isWishlisted: boolean;
  isAlertTracked: boolean;
  onClose: () => void;
  onAddToBag: (product: ProductDTO, quantity: number, customizationNote?: string) => Promise<void>;
  onToggleWishlist: (productId: number, productName: string) => void;
  onOpenNotifyMe: (product: ProductDTO) => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({
  product,
  inCartQty,
  isWishlisted,
  isAlertTracked,
  onClose,
  onAddToBag,
  onToggleWishlist,
  onOpenNotifyMe,
}) => {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState<'S' | 'M' | 'L' | 'XL' | 'Bespoke' | null>(null);
  const [tailoringNote, setTailoringNote] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedIdx(0);
    setQuantity(1);
    setSelectedSize(null);
    setTailoringNote('');
    recordRecentlyViewed(product);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

  if (!product) return null;

  const images =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : ['/images/sarees/banarasi-emerald.jpg'];
  const activeImage = images[selectedIdx] || images[0];
  const maxAddable = Math.max(0, product.stock - inCartQty);
  const isMens = (product.audience || '').toUpperCase() === 'MEN';
  const audienceLabel =
    (product.audience || 'WOMEN').toUpperCase() === 'MEN'
      ? "Men's Couture"
      : (product.audience || '').toUpperCase() === 'UNISEX'
        ? 'Unisex Heirloom'
        : "Women's Couture";

  const handleAddClick = async () => {
    if (product.stock <= 0 || maxAddable <= 0) return;
    setAdding(true);
    try {
      const combinedNote = [
        selectedSize ? `Size: ${selectedSize}` : '',
        tailoringNote.trim() ? tailoringNote.trim() : '',
      ]
        .filter(Boolean)
        .join(' · ');
      await onAddToBag(product, quantity, combinedNote || undefined);
      onClose();
    } finally {
      setAdding(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-4xl w-full border border-rose-200 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 animate-in fade-in zoom-in-95 duration-200 relative my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 hover:bg-rose-50 text-slate-700 hover:text-[#881337] border border-rose-100 shadow-sm cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image Column */}
        <div className="md:col-span-5 bg-[#faf8f6] p-4 sm:p-5 flex flex-col gap-3 border-b md:border-b-0 md:border-r border-rose-100">
          <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100 border border-rose-100 relative">
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`w-14 h-16 rounded-xl overflow-hidden border-2 flex-shrink-0 cursor-pointer ${
                    idx === selectedIdx ? 'border-[#881337]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Details Column */}
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <span className="px-2.5 py-0.5 rounded-full bg-[#881337] text-white text-[11px] font-bold">
                {audienceLabel}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-[#881337] border border-rose-200 text-[11px] font-bold">
                {product.categoryName}
              </span>
              {product.occasion && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-[11px] font-semibold inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  {product.occasion}
                </span>
              )}
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  product.stock > 0
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {product.stock > 0 ? `${product.stock} in stock` : 'Sold Out'}
              </span>
            </div>

            <h2
              id="quick-view-title"
              className="text-xl sm:text-2xl font-serif font-bold text-slate-900 leading-snug"
            >
              {product.name}
            </h2>

            {(product.reviewCount ?? 0) > 0 && (
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-700 text-white text-[11px] font-bold">
                  <span>{Number(product.averageRating || 0).toFixed(1)}</span>
                  <Star className="w-3 h-3 fill-white text-white" />
                </span>
                <Link
                  to={`/products/${product.id}#patron-reviews`}
                  onClick={onClose}
                  className="text-xs font-semibold text-[#881337] hover:underline"
                >
                  Read {product.reviewCount} Patron {product.reviewCount === 1 ? 'Review' : 'Reviews'}
                </Link>
              </div>
            )}

            <div className="flex items-baseline justify-between border-y border-rose-100 py-3">
              <div>
                <span className="text-2xl font-serif font-extrabold text-[#881337]">
                  ₹{Number(product.price).toLocaleString('en-IN')}
                </span>
                <p className="text-[11px] text-slate-400">Inclusive of GST & insured express delivery</p>
              </div>
              {inCartQty > 0 && (
                <span className="text-xs font-semibold text-[#881337] bg-rose-50 px-2.5 py-1 rounded-lg">
                  {inCartQty} in bag
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {product.description}
            </p>

            {/* Quick Size Pills + Bespoke Tailoring Note */}
            {!isAdmin && product.stock > 0 && (
              <div className="rounded-2xl bg-[#f5ede4]/70 border gold-hairline p-3.5 space-y-2.5">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
                    Select Fit / Size
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(['S', 'M', 'L', 'XL', 'Bespoke'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                          selectedSize === sz
                            ? 'bg-[#881337] text-amber-100 border-[#881337]'
                            : 'bg-white text-slate-700 border-rose-200 hover:border-[#881337]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5 text-[#881337]" />
                  <span>
                    {isMens
                      ? 'Optional Chest / Sleeve Sherwani & Bandhgala Fit Note'
                      : 'Optional Fall-Pico / Blouse Stitching Note'}
                  </span>
                </label>
                <input
                  type="text"
                  maxLength={250}
                  value={tailoringNote}
                  onChange={(e) => setTailoringNote(e.target.value)}
                  placeholder={
                    isMens
                      ? 'e.g., Chest 40", Sleeve 25", Trouser length 41"...'
                      : 'e.g., Fall & pico finished, Blouse chest 36"...'
                  }
                  className="w-full px-3 py-2 rounded-xl border border-rose-200 bg-white text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
                />
              </div>
            )}
          </div>

          <div className="space-y-3 pt-2">
            {isAdmin ? (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold text-amber-950">
                      Admin Preview Mode
                    </p>
                    <p className="text-[11px] text-amber-800">
                      Ordering and shopping bag actions are disabled for Administrator accounts.
                    </p>
                  </div>
                </div>
                <Link
                  to="/admin/dashboard"
                  onClick={onClose}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#881337] hover:bg-[#6d0f2b] text-white text-xs font-semibold shadow-sm whitespace-nowrap transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span>Admin Dashboard</span>
                </Link>
              </div>
            ) : (
            <div className="flex flex-wrap items-center gap-2.5">
              {product.stock > 0 && (
                <div className="flex items-center border border-rose-200 rounded-2xl bg-rose-50/40 overflow-hidden">
                  <button
                    type="button"
                    disabled={quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quick view quantity"
                    className="p-3 text-slate-700 hover:bg-rose-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3.5 text-sm font-bold text-slate-900 select-none">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    disabled={quantity >= maxAddable}
                    onClick={() => setQuantity((q) => Math.min(Math.max(1, maxAddable), q + 1))}
                    aria-label="Increase quick view quantity"
                    className="p-3 text-slate-700 hover:bg-rose-100 disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {product.stock <= 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenNotifyMe(product);
                  }}
                  className={`flex-1 py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border cursor-pointer ${
                    isAlertTracked
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : 'bg-rose-50 text-[#881337] border-rose-300 hover:bg-rose-100'
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  <span>{isAlertTracked ? 'Back-in-Stock Alert Active' : 'Notify Me When Restocked'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={adding || maxAddable <= 0}
                  onClick={handleAddClick}
                  className="flex-1 btn-maroon-solid py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-semibold shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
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
                        : `Add ${quantity} to Bag`}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id, product.name)}
                aria-label="Toggle Wishlist"
                className={`p-3.5 rounded-2xl border cursor-pointer ${
                  isWishlisted
                    ? 'bg-rose-50 border-rose-300 text-red-600'
                    : 'bg-white border-rose-200 text-slate-600 hover:text-red-500'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-rose-100 text-[11px] text-slate-500">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Silk Mark & Craft Certified
                </span>
                <span className="inline-flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5 text-[#881337]" />
                  Free Express Above ₹5,000
                </span>
              </div>
              <Link
                to={`/products/${product.id}`}
                onClick={onClose}
                className="font-bold text-[#881337] hover:underline inline-flex items-center gap-1"
              >
                <span>View Full Story & Reviews</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
