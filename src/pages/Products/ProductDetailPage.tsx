import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  Scissors,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { productService, ProductDTO } from '@/services/productService';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, itemQuantities } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<ProductDTO[]>([]);
  const [selectedImageIdx, setSelectedImageIdx] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [adding, setAdding] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const productId = Number(id);
    if (!id || Number.isNaN(productId)) {
      setError('Invalid product identifier.');
      setLoading(false);
      return;
    }

    let mounted = true;
    setLoading(true);
    setError(null);
    setSelectedImageIdx(0);
    setQuantity(1);

    productService
      .getProductById(productId)
      .then(async (prod) => {
        if (!mounted) return;
        setProduct(prod);
        try {
          const allInCat = await productService.getProducts({ categoryId: prod.categoryId });
          if (mounted) {
            setRelatedProducts(allInCat.filter((p) => p.id !== prod.id).slice(0, 4));
          }
        } catch {
          // Ignore optional related fetch failures
        }
      })
      .catch((err: { message?: string }) => {
        if (mounted) setError(err.message || 'Creation not found.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  const handleAdd = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Please sign in to add items to your bag' } });
      return;
    }
    setAdding(true);
    try {
      await addToCart(product.id, quantity);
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

  const images =
    product?.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : ['/images/sarees/banarasi-emerald.jpg'];

  const isWishlisted = product ? wishlistIds.includes(product.id) : false;
  const inCartQty = product ? itemQuantities[product.id] || 0 : 0;
  const maxAddable = product ? Math.max(0, product.stock - inCartQty) : 0;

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
              {/* Left: Gallery */}
              <div className="lg:col-span-6 space-y-4">
                <div className="relative aspect-[3/4] rounded-3xl overflow-hidden bg-white border border-rose-100 shadow-lg">
                  <img
                    src={images[selectedImageIdx] || images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold bg-[#881337] text-white shadow">
                    {product.categoryName}
                  </span>
                </div>

                {images.length > 1 && (
                  <div className="flex gap-3 overflow-x-auto pb-1">
                    {images.map((url, idx) => (
                      <button
                        key={url + idx}
                        type="button"
                        onClick={() => setSelectedImageIdx(idx)}
                        className={`w-20 h-24 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                          selectedImageIdx === idx ? 'border-[#881337] scale-105' : 'border-rose-100 opacity-70'
                        }`}
                      >
                        <img src={url} alt={`${product.name} view ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Right: Details & Actions */}
              <div className="lg:col-span-6 bg-white rounded-3xl border border-rose-100 p-6 sm:p-8 shadow-sm space-y-6">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-[#881337] border border-rose-200 text-[11px] font-bold">
                      <Sparkles className="w-3 h-3" />
                      Siya Vastra Atelier
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                      <ShieldCheck className="w-3 h-3" />
                      Silk Mark Certified
                    </span>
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
                    Artisanal Provenance
                  </h2>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {product.description ||
                      'Handcrafted on heirloom looms using pure silk and tested zari for festive and bridal occasions.'}
                  </p>
                </div>

                {/* Quantity + Action Buttons */}
                <div className="space-y-3 pt-2">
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

                    <button
                      type="button"
                      disabled={adding || product.stock <= 0 || maxAddable <= 0}
                      onClick={handleAdd}
                      className="flex-1 btn-maroon-solid py-3.5 px-6 rounded-2xl text-sm font-semibold shadow-lg shadow-rose-950/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      {adding ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <ShoppingBag className="w-4 h-4" />
                      )}
                      <span>
                        {product.stock <= 0
                          ? 'Currently Sold Out'
                          : maxAddable <= 0
                          ? 'Maximum Stock in Bag'
                          : adding
                          ? 'Adding...'
                          : `Add ${quantity} to Shopping Bag`}
                      </span>
                    </button>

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
                </div>

                {/* Craft & Service Guarantees */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-rose-100 text-xs text-slate-600">
                  <div className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#faf8f6] border border-rose-100/70">
                    <Scissors className="w-4 h-4 text-[#881337] flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-slate-800">Complimentary Fall & Pico</p>
                      <p className="text-[11px] text-slate-500">Custom blouse finishing by atelier tailors</p>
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
          </div>
        )}
      </main>
    </div>
  );
};
