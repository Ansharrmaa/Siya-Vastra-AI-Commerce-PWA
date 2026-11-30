import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart, ShoppingBag, Trash2, ArrowRight, RefreshCw } from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { useWishlist } from '@/context/WishlistContext';
import { useCart } from '@/context/CartContext';

export const WishlistPage: React.FC = () => {
  const { wishlistProducts, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleMoveToBag = async (productId: number, name: string) => {
    setBusyId(productId);
    try {
      await addToCart(productId, 1);
      await removeFromWishlist(productId);
      setStatusMessage(`Moved "${name}" into your shopping bag.`);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setStatusMessage(apiErr.message || 'Unable to move item to bag.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f6] selection:bg-[#881337] selection:text-white">
      <AppHeader />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <Link
              to="/customerhome"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-900 hover:text-rose-950 transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Storefront</span>
            </Link>
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
              Your Saved <span className="text-[#881337]">Wishlist</span>
            </h1>
          </div>

          <Link
            to="/cart"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-rose-200 text-xs font-semibold text-[#881337] hover:bg-rose-50"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Open Shopping Bag</span>
          </Link>
        </div>

        {statusMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs font-semibold text-[#881337]">
            {statusMessage}
          </div>
        )}

        {wishlistProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-rose-100 p-12 text-center shadow-sm max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-[#881337]">
              <Heart className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-900">
              No saved creations yet
            </h2>
            <p className="text-sm text-slate-500">
              Tap the heart icon on any handcrafted saree or bridal piece to save it here across visits.
            </p>
            <Link
              to="/customerhome"
              className="btn-maroon-solid inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-semibold"
            >
              <span>Explore Creations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlistProducts.map((product) => (
              <div
                key={product.id}
                className="bg-white rounded-3xl p-3 border border-rose-100 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <Link
                    to={`/products/${product.id}`}
                    className="block relative aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100 mb-3"
                  >
                    <img
                      src={product.imageUrls?.[0] || '/images/sarees/banarasi-emerald.jpg'}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#881337] text-white">
                      {product.categoryName}
                    </span>
                  </Link>
                  <div className="px-1 space-y-1">
                    <Link
                      to={`/products/${product.id}`}
                      className="font-serif font-bold text-slate-900 text-sm line-clamp-2 hover:text-[#881337]"
                    >
                      {product.name}
                    </Link>
                    <p className="text-base font-bold font-serif text-[#881337]">
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-100">
                  <button
                    type="button"
                    disabled={busyId === product.id || product.stock <= 0}
                    onClick={() => handleMoveToBag(product.id, product.name)}
                    className="flex-1 btn-maroon-solid py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {busyId === product.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <ShoppingBag className="w-3.5 h-3.5" />
                    )}
                    <span>{product.stock <= 0 ? 'Sold Out' : 'Move to Bag'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === product.id}
                    onClick={() => removeFromWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
