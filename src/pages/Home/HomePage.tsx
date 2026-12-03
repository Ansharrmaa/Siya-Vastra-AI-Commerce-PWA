import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ShoppingBag,
  Heart,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Scissors,
  CheckCircle2,
  TrendingUp,
  Lock,
  RefreshCw,
  Check,
  AlertCircle,
  Plus,
  Minus,
  Search,
  SlidersHorizontal,
  X,
  Bell,
  Eye,
  Crown,
  Flame,
  Users,
  Landmark,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { NotifyMeModal } from '@/components/common/NotifyMeModal';
import { QuickViewModal } from '@/components/common/QuickViewModal';
import { RecentlyViewedRail } from '@/components/common/RecentlyViewedRail';
import { useAuth } from '@/context/AuthContext';
import { buildSnapshotFromProduct } from '@/services/guestCartService';
import { getTrackedStockAlertProductIds } from '@/services/stockAlertService';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import {
  AudienceSegment,
  productService,
  CategoryDTO,
  ProductDTO,
} from '@/services/productService';

const OCCASION_STORES = [
  { id: 'All', label: 'All Occasions', tagline: 'Full Couture Archive' },
  { id: 'Bridal', label: 'Bridal', tagline: 'Trousseau, Sherwanis & Heirloom Zardozi' },
  { id: 'Festive & Diwali', label: 'Festive & Diwali', tagline: 'Jewel Silks, Bundis & Kani Shawls' },
  { id: 'Wedding Guest', label: 'Wedding Guest', tagline: 'Paithani Drapes & Velvet Bandhgalas' },
  { id: 'Puja & Temple', label: 'Puja & Temple', tagline: 'Pure Muga, Gadwal & Mulberry Kurtas' },
] as const;

// Fallback curated categories for offline/guest view
const FALLBACK_CATEGORIES: CategoryDTO[] = [
  { id: 1, name: 'Heritage Sarees' },
  { id: 2, name: 'Bridal Couture' },
  { id: 3, name: 'Kurta & Sets' },
  { id: 4, name: 'Contemporary Drapes' },
  { id: 5, name: 'Artisan Dupattas & Stoles' },
  { id: 6, name: 'Festive Lehengas' },
  { id: 7, name: "Men's Royal Sherwanis" },
  { id: 8, name: "Men's Bandhgalas & Jacket Sets" },
];

// Fallback products for preview if unauthenticated or offline
const FALLBACK_PRODUCTS: ProductDTO[] = [
  {
    id: 1,
    name: 'Varanasi Pure Katan Silk Saree in Crimson & Antique Zari',
    description: 'Handwoven on traditional pit looms by master artisans of Varanasi.',
    price: 18499.0,
    stock: 12,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    imageUrls: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 2,
    name: 'Gulbahar Hand-Embroidered Raw Silk Bridal Lehenga Set',
    description: 'Exquisite bridal lehenga set featuring hand-sewn zardozi and marodi work.',
    price: 44999.0,
    stock: 5,
    categoryName: 'Bridal Couture',
    categoryId: 2,
    imageUrls: [
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 3,
    name: 'Chanderi Tissue Anarkali Suit with Resham Threadwork',
    description: 'Elegant Chanderi tissue anarkali with resham threadwork.',
    price: 9499.0,
    stock: 25,
    categoryName: 'Kurta & Sets',
    categoryId: 3,
    imageUrls: [
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 4,
    name: 'Champagne Georgette Drape Saree with Pearl Scalloped Border',
    description: 'Modern drape saree in champagne georgette with hand-stitched pearl border.',
    price: 14899.0,
    stock: 15,
    categoryName: 'Contemporary Drapes',
    categoryId: 4,
    imageUrls: [
      'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 5,
    name: 'Royal Emerald Banarasi Katan Silk Saree',
    description: 'Pure mulberry Katan silk in jewel emerald handwoven in Varanasi with antique gold kadwa zari floral jaal.',
    price: 34999.0,
    stock: 15,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    imageUrls: ['/images/sarees/banarasi-emerald.jpg'],
  },
  {
    id: 6,
    name: 'Patan Patola Crimson Navratna Double Ikat Saree',
    description: 'Rare museum-grade double-ikat Patola saree from Gujarat in ruby crimson and saffron gold geometric motifs.',
    price: 58999.0,
    stock: 10,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    imageUrls: ['/images/sarees/patola-ruby.jpg'],
  },
  {
    id: 7,
    name: 'Maharani Paithani Peacock Pallu Silk Saree',
    description: 'Handloom Yeola Paithani in royal violet and magenta silk with luminous gold zari dancing peacock pallu.',
    price: 42499.0,
    stock: 12,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    imageUrls: ['/images/sarees/paithani-peacock.jpg'],
  },
  {
    id: 8,
    name: 'Assamese Muga Golden Tissue Heritage Saree',
    description: 'Authentic GI-tagged Assamese Muga gold silk with natural champagne lustre and maroon kingkhap temple borders.',
    price: 36499.0,
    stock: 14,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    imageUrls: ['/images/sarees/muga-gold.jpg'],
  },
];

export const HomePage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const {
    addToCart: addToCartContext,
    itemQuantities,
    updateCartQuantity,
    openMiniBag,
  } = useCart();
  const { wishlistIds, toggleWishlist: togglePersistedWishlist } = useWishlist();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryDTO[]>(FALLBACK_CATEGORIES);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedAudience, setSelectedAudience] = useState<'ALL' | AudienceSegment>('ALL');
  const [selectedOccasion, setSelectedOccasion] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [priceBand, setPriceBand] = useState<'all' | 'under15k' | '15to35k' | 'above35k'>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'newest'>('default');
  const [products, setProducts] = useState<ProductDTO[]>(FALLBACK_PRODUCTS);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(false);

  // Cart feedback toast state & loading
  const [cartToast, setCartToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [addingProductId, setAddingProductId] = useState<number | null>(null);
  const [notifyProduct, setNotifyProduct] = useState<ProductDTO | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [trackedAlertIds, setTrackedAlertIds] = useState<Set<number>>(() =>
    getTrackedStockAlertProductIds()
  );

  const [emailInput, setEmailInput] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Debounce search input cleanly
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery.trim()), 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch Live Categories & Products from backend for both guests and signed-in members
  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setIsLoadingProducts(true);
      try {
        const cats = await productService.getCategories();
        if (isMounted && cats && cats.length > 0) {
          setCategories(cats);
        }

        const minPrice =
          priceBand === '15to35k' ? 15000 : priceBand === 'above35k' ? 35000 : undefined;
        const maxPrice =
          priceBand === 'under15k' ? 15000 : priceBand === '15to35k' ? 35000 : undefined;

        const prods = await productService.getProducts({
          categoryId: selectedCategoryId !== null ? selectedCategoryId : undefined,
          q: debouncedQuery || undefined,
          minPrice,
          maxPrice,
          inStockOnly,
          sort: sortBy,
          audience: selectedAudience !== 'ALL' ? selectedAudience : undefined,
          occasion: selectedOccasion !== 'All' ? selectedOccasion : undefined,
        });
        if (isMounted && prods) {
          setProducts(prods);
        }
      } catch (err) {
        console.warn('Could not fetch live products/categories, using offline preview:', err);
        if (isMounted) {
          setCategories(FALLBACK_CATEGORIES);
          setProducts(
            selectedCategoryId === null
              ? FALLBACK_PRODUCTS
              : FALLBACK_PRODUCTS.filter((p) => p.categoryId === selectedCategoryId)
          );
        }
      } finally {
        if (isMounted) {
          setIsLoadingProducts(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [
    isAuthenticated,
    selectedCategoryId,
    selectedAudience,
    selectedOccasion,
    debouncedQuery,
    priceBand,
    inStockOnly,
    sortBy,
  ]);

  const handleSelectCategory = (catId: number | null) => {
    setSelectedCategoryId(catId);
  };

  const handleResetFilters = () => {
    setSelectedCategoryId(null);
    setSelectedAudience('ALL');
    setSelectedOccasion('All');
    setSearchQuery('');
    setDebouncedQuery('');
    setPriceBand('all');
    setInStockOnly(false);
    setSortBy('default');
  };

  const toggleWishlist = async (id: number, name: string) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { message: 'Please sign in to save items to your wishlist' } });
      return;
    }
    try {
      const favorited = await togglePersistedWishlist(id);
      setCartToast({
        message: favorited ? `Saved "${name}" to your wishlist!` : `Removed "${name}" from wishlist.`,
        type: 'success',
      });
      setTimeout(() => setCartToast(null), 2500);
    } catch {
      setCartToast({ message: 'Unable to update wishlist right now.', type: 'error' });
      setTimeout(() => setCartToast(null), 3000);
    }
  };

  const handleAddToCart = async (product: ProductDTO) => {
    setAddingProductId(product.id);
    try {
      await addToCartContext(product.id, 1, undefined, buildSnapshotFromProduct(product));
      openMiniBag?.();
      setCartToast({ message: `"${product.name}" added to cart!`, type: 'success' });
      setTimeout(() => setCartToast(null), 3000);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setCartToast({ message: error.message || 'Failed to add item to cart', type: 'error' });
      setTimeout(() => setCartToast(null), 4000);
    } finally {
      setAddingProductId(null);
    }
  };

  const handleStepCartQuantity = async (product: ProductDTO, nextQty: number) => {
    setAddingProductId(product.id);
    try {
      await updateCartQuantity(product.id, nextQty);
      setCartToast({
        message:
          nextQty <= 0
            ? `Removed "${product.name}" from cart.`
            : `"${product.name}" quantity updated to ${nextQty}.`,
        type: 'success',
      });
      setTimeout(() => setCartToast(null), 2500);
    } catch (err: unknown) {
      const error = err as { message?: string };
      setCartToast({ message: error.message || 'Failed to update bag', type: 'error' });
      setTimeout(() => setCartToast(null), 3500);
    } finally {
      setAddingProductId(null);
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setNewsletterSubscribed(true);
      setEmailInput('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-maroon-800 selection:text-white bg-[#faf8f6]">
      {/* 1. Header with Logo, Cart Icon & Profile Dropdown */}
      <AppHeader />

      {/* Floating Add to Cart Toast Notification */}
      {cartToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl border backdrop-blur-md ${
              cartToast.type === 'success'
                ? 'bg-emerald-900/90 text-white border-emerald-700/50'
                : 'bg-rose-950/90 text-white border-rose-800/50'
            }`}
          >
            {cartToast.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-300 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-300 flex-shrink-0" />
            )}
            <span className="text-xs font-semibold">{cartToast.message}</span>
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="ml-2 text-xs font-bold underline hover:opacity-80"
            >
              View Cart
            </button>
          </div>
        </div>
      )}

      {/* 2. Category Navigation Bar (Sticky beneath header) */}
      <nav className="sticky top-20 z-30 bg-white/95 backdrop-blur-md border-b border-rose-900/10 shadow-sm py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1 w-full">
            <button
              type="button"
              onClick={() => handleSelectCategory(null)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                selectedCategoryId === null
                  ? 'btn-maroon-solid shadow-rose-950/20 scale-[1.02]'
                  : 'bg-white hover:bg-rose-50 text-slate-700 border border-rose-100 hover:border-rose-300'
              }`}
            >
              All Creations
            </button>

            {categories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shadow-sm ${
                    isSelected
                      ? 'btn-maroon-solid shadow-rose-950/20 scale-[1.02]'
                      : 'bg-white hover:bg-rose-50 text-slate-700 border border-rose-100 hover:border-rose-300'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {isAuthenticated && (
            <div className="hidden lg:flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex-shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Catalog</span>
            </div>
          )}
        </div>
      </nav>

      <main className="flex-1">
        {/* ================= HERO SECTION ================= */}
        <section className="relative overflow-hidden pt-8 pb-16 lg:pt-12 lg:pb-24 px-4 sm:px-6 lg:px-8">
          <div className="absolute top-1/4 left-10 w-96 h-96 bg-rose-200/35 rounded-full blur-3xl -z-10 pointer-events-none" />
          <div className="absolute top-1/3 right-10 w-96 h-96 bg-pink-100/30 rounded-full blur-3xl -z-10 pointer-events-none" />

          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Hero Content */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill border border-rose-200 text-maroon-900 text-xs font-semibold shadow-sm bg-white/60">
                  <Sparkles className="w-4 h-4 text-maroon-700" />
                  <span>The 2026 Royal Heritage Collection</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-slate-900 leading-[1.15] tracking-tight">
                  Timeless Elegance,{' '}
                  <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-maroon-900 via-rose-800 to-maroon-700">
                    Handcrafted
                  </span>{' '}
                  for Royalty.
                </h1>

                <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl font-light">
                  Step into the world of <strong>Siya Vastra</strong>. Authentic Banarasi silks,
                  bespoke bridal lehengas, regal men’s zardozi sherwanis & Jodhpur bandhgalas crafted by India’s finest generational ateliers.
                </p>

                {/* Call to Actions */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <a
                    href="#product-catalog"
                    className="btn-maroon-solid inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-semibold text-sm shadow-lg shadow-rose-950/25 hover:shadow-rose-950/35 hover:scale-[1.02] active:scale-[0.99] transition-all"
                  >
                    <span>Browse Collection</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>

                  {!isAuthenticated ? (
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-rose-50 text-rose-950 font-semibold text-sm transition-all shadow-sm border border-rose-200/80"
                    >
                      <span>Join The Privé Club</span>
                    </Link>
                  ) : (
                    <Link
                      to="/orders"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-rose-50 text-rose-950 font-semibold text-sm transition-all shadow-sm border border-rose-200/80"
                    >
                      <span>My Orders</span>
                    </Link>
                  )}
                </div>

                {/* Trust Highlights */}
                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-rose-900/10 max-w-xl">
                  <div>
                    <div className="text-2xl font-bold font-serif text-maroon-900">100%</div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">Pure Silk Certified</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold font-serif text-maroon-900">1,200+</div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">Artisan Families</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold font-serif text-maroon-900">4.9 ★</div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">25,000+ Patrons</div>
                  </div>
                </div>
              </div>

              {/* Right Hero Visual */}
              <div className="lg:col-span-5 relative">
                <div className="relative rounded-3xl overflow-hidden glass-surface-elevated p-3 shadow-2xl border border-rose-200/50 bg-white/40">
                  <div className="relative aspect-[3/4] rounded-2xl overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=85"
                      alt="Siya Vastra Royal Banarasi Silk Saree"
                      className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/10" />

                    <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl glass-surface border border-white/40 text-slate-900 space-y-1 bg-white/80">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-maroon-800 tracking-wider uppercase text-[11px]">
                          Masterpiece No. 402
                        </span>
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full text-[10px]">
                          <CheckCircle2 className="w-3 h-3" /> In Stock
                        </span>
                      </div>
                      <h4 className="font-serif font-bold text-base text-slate-900">
                        Varanasi Heirloom Gold Zari Drape
                      </h4>
                      <p className="text-xs text-slate-600">
                        Woven across 24 days on hand-operated jacquard pit looms.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. PRODUCT LIST SECTION ================= */}
        <section id="product-catalog" className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 pb-4 border-b border-rose-900/10">
              <div>
                <span className="inline-flex items-center gap-1.5 text-maroon-800 text-xs font-bold tracking-widest uppercase">
                  <TrendingUp className="w-3.5 h-3.5 text-maroon-700" />
                  {selectedCategoryId === null
                    ? 'Women & Men Atelier Collections'
                    : categories.find((c) => c.id === selectedCategoryId)?.name || 'Filtered'}
                </span>
                <h2 className="text-3xl font-serif font-bold text-slate-900 mt-1">
                  Royal Couture for Women & Men
                </h2>
              </div>

              {/* Status indicator */}
              <div className="mt-3 sm:mt-0 flex items-center gap-2">
                {!isAuthenticated ? (
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-maroon-900 text-xs font-semibold border border-rose-200 transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Live Atelier Catalog · Instant Guest Bag</span>
                  </Link>
                ) : (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-maroon-900 text-xs font-semibold border border-rose-200">
                    <Sparkles className="w-3.5 h-3.5 text-rose-700" />
                    <span>Privé Pricing & Immediate Dispatch</span>
                  </div>
                )}
              </div>
            </div>

            {/* Segmented Women / Men Switcher & Curated Occasion Stores (Nykaa Fashion style) */}
            <div className="mb-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="tablist"
                  aria-label="Shop by Wardrobe"
                  className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-white border border-rose-100 shadow-xs"
                >
                  {(
                    [
                      { id: 'ALL', label: 'All Couture' },
                      { id: 'WOMEN', label: 'Women' },
                      { id: 'MEN', label: 'Men' },
                      { id: 'UNISEX', label: 'Heirloom Shawls & Stoles' },
                    ] as const
                  ).map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      role="tab"
                      aria-selected={selectedAudience === seg.id}
                      onClick={() => setSelectedAudience(seg.id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedAudience === seg.id
                          ? 'bg-[#881337] text-white shadow-sm'
                          : 'text-slate-600 hover:text-[#881337] hover:bg-rose-50/80'
                      }`}
                    >
                      {seg.label}
                    </button>
                  ))}
                </div>

                <span className="text-xs font-medium text-slate-500">
                  Showing <strong className="text-[#881337]">{products.length}</strong> curated creations
                </span>
              </div>

              {/* Curated Occasion Store Pills */}
              <div className="bg-gradient-to-r from-rose-50/80 via-white to-amber-50/70 rounded-3xl border border-rose-100 p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#881337]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#881337]">
                      Curated Occasion Stores
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 hidden sm:inline">
                    {OCCASION_STORES.find((o) => o.id === selectedOccasion)?.tagline}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {OCCASION_STORES.map((occ) => {
                    const active = selectedOccasion === occ.id;
                    const IconComp =
                      occ.id === 'Bridal'
                        ? Crown
                        : occ.id === 'Festive & Diwali'
                          ? Flame
                          : occ.id === 'Wedding Guest'
                            ? Users
                            : occ.id === 'Puja & Temple'
                              ? Landmark
                              : Sparkles;
                    return (
                      <button
                        key={occ.id}
                        type="button"
                        onClick={() => setSelectedOccasion(occ.id)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold transition-all cursor-pointer border ${
                          active
                            ? 'bg-[#881337] text-white border-[#881337] shadow-md shadow-rose-950/15 scale-[1.01]'
                            : 'bg-white text-slate-700 border-rose-200/80 hover:border-[#881337]/50 hover:bg-rose-50/60'
                        }`}
                      >
                        <IconComp className={`w-3.5 h-3.5 ${active ? 'text-amber-200' : 'text-[#881337]'}`} />
                        <span>{occ.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Search, Price Filter & Sort Toolbar */}
            <div className="mb-8 bg-white rounded-3xl border border-rose-100 p-4 shadow-sm space-y-3.5">
              <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search sarees, Sherwani, Bandhgala, Patola, Paithani, Lehenga..."
                    aria-label="Search products"
                    className="w-full pl-10 pr-9 py-2.5 rounded-2xl border border-rose-100 bg-[#faf8f6] text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl border border-rose-100 bg-[#faf8f6] text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="accent-[#881337]"
                    />
                    <span>In Stock Only</span>
                  </label>

                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-2xl border border-rose-100 bg-[#faf8f6]">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#881337]" />
                    <select
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc' | 'newest')
                      }
                      aria-label="Sort products"
                      className="text-xs font-semibold text-slate-700 bg-transparent focus:outline-none cursor-pointer"
                    >
                      <option value="default">Sort: Featured</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                      <option value="newest">Newest Creations</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-rose-100/60">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                    Price:
                  </span>
                  {(
                    [
                      { id: 'all', label: 'All Prices' },
                      { id: 'under15k', label: 'Under ₹15,000' },
                      { id: '15to35k', label: '₹15,000 – ₹35,000' },
                      { id: 'above35k', label: 'Luxury ₹35,000+' },
                    ] as const
                  ).map((band) => (
                    <button
                      key={band.id}
                      type="button"
                      onClick={() => setPriceBand(band.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        priceBand === band.id
                          ? 'bg-[#881337] text-white shadow-sm'
                          : 'bg-rose-50/70 text-slate-700 hover:bg-rose-100'
                      }`}
                    >
                      {band.label}
                    </button>
                  ))}
                </div>

                {(selectedCategoryId !== null ||
                  selectedAudience !== 'ALL' ||
                  selectedOccasion !== 'All' ||
                  debouncedQuery !== '' ||
                  priceBand !== 'all' ||
                  inStockOnly ||
                  sortBy !== 'default') && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-semibold text-[#881337] hover:underline cursor-pointer"
                  >
                    Reset All Filters ({products.length} shown)
                  </button>
                )}
              </div>
            </div>

            {/* Loading Spinner */}
            {isLoadingProducts && (
              <div className="py-16 flex flex-col items-center justify-center gap-3">
                <RefreshCw className="w-8 h-8 text-rose-900 animate-spin" />
                <p className="text-xs text-slate-500 font-medium">
                  Loading authentic handloom masterworks...
                </p>
              </div>
            )}

            {/* Product Grid */}
            {!isLoadingProducts && products.length === 0 ? (
              <div className="py-16 text-center rounded-3xl bg-white border border-rose-100 p-8 shadow-sm">
                <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-serif font-bold text-slate-800">
                  No products found
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Try selecting another category or check back soon for our new releases.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 px-4 py-2 rounded-xl btn-maroon-solid text-xs font-semibold"
                >
                  View All Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
                {products.map((product) => {
                  const isFavorited = wishlistIds.includes(product.id);
                  const displayImage =
                    product.imageUrls && product.imageUrls.length > 0
                      ? product.imageUrls[0]
                      : 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80';

                  return (
                    <div
                      key={product.id}
                      className="group bg-white rounded-3xl p-3 flex flex-col justify-between border border-rose-900/10 shadow-sm hover:shadow-xl hover:border-rose-300 transition-all duration-300"
                    >
                      <div>
                        {/* Product Image */}
                        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-3.5 bg-slate-100">
                          <Link to={`/products/${product.id}`} className="block w-full h-full">
                            <img
                              src={displayImage}
                              alt={product.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              loading="lazy"
                            />
                          </Link>

                          {/* Category & Audience/Occasion Badges */}
                          <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1 pointer-events-none">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#881337] text-white shadow-sm">
                              {product.categoryName}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {product.audience && (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-white/90 text-slate-800 shadow-xs">
                                  {product.audience === 'MEN'
                                    ? 'Men'
                                    : product.audience === 'UNISEX'
                                      ? 'Unisex'
                                      : 'Women'}
                                </span>
                              )}
                              {product.occasion && (
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100/95 text-amber-900 shadow-xs">
                                  {product.occasion}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Wishlist & Quick View Floating Actions */}
                          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => toggleWishlist(product.id, product.name)}
                              aria-label="Save to Wishlist"
                              className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:text-red-500 hover:scale-110 active:scale-95 transition-all shadow-sm cursor-pointer"
                            >
                              <Heart
                                className={`w-4 h-4 ${
                                  isFavorited ? 'fill-red-500 text-red-500' : ''
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => setQuickViewProduct(product)}
                              aria-label={`Quick view ${product.name}`}
                              title="Quick View without losing scroll"
                              className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:text-[#881337] hover:scale-110 active:scale-95 transition-all shadow-sm cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Hover Quick View Pill at bottom of photo */}
                          <button
                            type="button"
                            onClick={() => setQuickViewProduct(product)}
                            className="absolute bottom-2.5 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-[#881337] text-[11px] font-bold shadow-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer border border-rose-200"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Quick View</span>
                          </button>
                        </div>

                        {/* Product Title & Info */}
                        <div className="px-1 space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Stock: {product.stock} units</span>
                            <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.2 rounded">
                              Silk Mark
                            </span>
                          </div>

                          <Link to={`/products/${product.id}`} className="block">
                            <h3 className="font-serif font-bold text-slate-900 text-sm line-clamp-2 group-hover:text-maroon-800 transition-colors leading-snug">
                              {product.name}
                            </h3>
                          </Link>

                          {product.description && (
                            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                              {product.description}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Price and Add to Cart */}
                      <div className="px-1 pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-base font-bold font-serif text-maroon-900">
                            ₹{Number(product.price).toLocaleString('en-IN')}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            All taxes included
                          </div>
                        </div>

                        {(itemQuantities[product.id] || 0) > 0 ? (
                          <div className="inline-flex items-center border border-rose-300 rounded-xl bg-rose-50/70 shadow-sm overflow-hidden">
                            <button
                              type="button"
                              disabled={addingProductId === product.id}
                              onClick={() =>
                                handleStepCartQuantity(product, (itemQuantities[product.id] || 0) - 1)
                              }
                              className="p-2 text-[#881337] hover:bg-rose-100 transition-colors disabled:opacity-50 cursor-pointer"
                              aria-label={`Decrease quantity for ${product.name}`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-bold text-[#881337] select-none min-w-[26px] text-center">
                              {itemQuantities[product.id]}
                            </span>
                            <button
                              type="button"
                              disabled={
                                addingProductId === product.id ||
                                (itemQuantities[product.id] || 0) >= product.stock
                              }
                              onClick={() => handleAddToCart(product)}
                              className="p-2 text-[#881337] hover:bg-rose-100 transition-colors disabled:opacity-50 cursor-pointer"
                              aria-label={`Add another ${product.name} to cart`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : product.stock <= 0 ? (
                          <button
                            type="button"
                            onClick={() => setNotifyProduct(product)}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shadow-xs active:scale-95 cursor-pointer border ${
                              trackedAlertIds.has(product.id)
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                : 'bg-rose-50 text-[#881337] border-rose-300 hover:bg-rose-100'
                            }`}
                          >
                            <Bell className="w-3.5 h-3.5" />
                            <span>
                              {trackedAlertIds.has(product.id) ? 'Alert Active' : 'Notify Me'}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={addingProductId === product.id}
                            onClick={() => handleAddToCart(product)}
                            className="btn-maroon-solid inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shadow-sm active:scale-95 disabled:opacity-75 cursor-pointer"
                          >
                            {addingProductId === product.id ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <ShoppingBag className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {addingProductId === product.id
                                ? 'Adding...'
                                : 'Add to Cart'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ================= BRAND PROMISES ================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-rose-50/40 border-y border-rose-900/5">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-maroon-900 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Scissors className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-slate-900 text-base">
                    Bespoke Tailoring
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Complimentary custom blouse & fall-pico tailoring with every saree purchase.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-maroon-900 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-slate-900 text-base">
                    Pure Silk Guarantee
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Silk Mark certified fabrics directly sourced from handloom weaving cooperatives.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-maroon-900 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-slate-900 text-base">
                    Express Pan-India
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Safe, insured 2-4 day shipping with tamper-evident luxury keepsake boxes.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-maroon-900 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <RotateCcw className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-slate-900 text-base">
                    Effortless Returns
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Hassle-free 7-day doorstep return pickup and instant store credit/refund.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= RECENTLY VIEWED COUTURE ================= */}
        <RecentlyViewedRail liveCatalog={products} />

        {/* ================= VIP PRIVÉ NEWSLETTER ================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto relative rounded-3xl overflow-hidden bg-white p-8 sm:p-14 border border-rose-200/50 shadow-2xl text-center">
            <div className="absolute top-0 right-0 w-80 h-80 bg-rose-200/30 rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-200/20 rounded-full blur-3xl -z-10" />

            <div className="max-w-xl mx-auto space-y-4">
              <span className="text-maroon-800 text-xs font-bold tracking-widest uppercase">
                Siya Vastra Privé Circle
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
                Receive Early Access to Artisan Releases
              </h2>
              <p className="text-slate-600 text-sm">
                Join our private circle to enjoy complimentary styling consultations, secret festive previews,
                and ₹1,500 welcome credit on your first order.
              </p>

              {newsletterSubscribed ? (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-maroon-900 text-sm font-semibold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-maroon-700" />
                  <span>Welcome to Siya Vastra Privé. We have sent your invitation code.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto pt-2"
                >
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="flex-1 px-4 py-3 rounded-2xl border border-rose-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-rose-800"
                  />
                  <button
                    type="submit"
                    className="btn-maroon-solid px-6 py-3 rounded-2xl font-semibold text-sm shadow-md transition-colors flex-shrink-0"
                  >
                    Join Privé
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <QuickViewModal
        product={quickViewProduct}
        inCartQty={quickViewProduct ? itemQuantities[quickViewProduct.id] || 0 : 0}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        isAlertTracked={quickViewProduct ? trackedAlertIds.has(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={async (prod, qty, note) => {
          await addToCartContext(prod.id, qty, note, buildSnapshotFromProduct(prod));
          openMiniBag?.();
          setCartToast({ message: `Added ${qty} × "${prod.name}" to bag!`, type: 'success' });
          setTimeout(() => setCartToast(null), 3000);
        }}
        onToggleWishlist={toggleWishlist}
        onOpenNotifyMe={(prod) => setNotifyProduct(prod)}
      />

      <NotifyMeModal
        product={notifyProduct}
        defaultEmail={user?.email || ''}
        defaultName={user?.fullName || user?.username || ''}
        onClose={() => setNotifyProduct(null)}
        onSubscribed={(productId, msg) => {
          setTrackedAlertIds(getTrackedStockAlertProductIds());
          setCartToast({ message: msg, type: 'success' });
          setTimeout(() => setCartToast(null), 4000);
          void productId;
        }}
      />

      {/* 4. Footer */}
      <footer className="bg-slate-950 text-slate-400 text-xs pt-16 pb-12 border-t border-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="inline-block">
              <span className="text-2xl font-serif font-bold tracking-tight text-white">
                Siya <span className="text-rose-500">Vastra</span>
              </span>
            </Link>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              Celebrating India’s rich textile tapestry through authentic artisanal craftsmanship,
              timeless silken grace, and modern luxury sensibilities.
            </p>
          </div>

          {/* Heritage Collections */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm tracking-wide">Women & Men Collections</h4>
            <ul className="space-y-2">
              <li><a href="#product-catalog" className="hover:text-rose-400 transition-colors">Varanasi & Kanjeevaram Silks</a></li>
              <li><a href="#product-catalog" className="hover:text-rose-400 transition-colors">Men's Zardozi Sherwanis</a></li>
              <li><a href="#product-catalog" className="hover:text-rose-400 transition-colors">Jodhpur Velvet Bandhgalas</a></li>
              <li><a href="#product-catalog" className="hover:text-rose-400 transition-colors">Raw Silk Bridal Lehengas</a></li>
            </ul>
          </div>

          {/* Client Concierge */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm tracking-wide">Client Concierge</h4>
            <ul className="space-y-2">
              <li><a href="#" className="hover:text-rose-400 transition-colors">Custom Tailoring Guide</a></li>
              <li><a href="#" className="hover:text-rose-400 transition-colors">Silk Care & Preservation</a></li>
              <li><a href="#" className="hover:text-rose-400 transition-colors">Shipping & Returns</a></li>
              <li><a href="#" className="hover:text-rose-400 transition-colors">Stylist Assistance</a></li>
            </ul>
          </div>

          {/* Account */}
          <div className="space-y-3">
            <h4 className="font-bold text-white text-sm tracking-wide">Member Access</h4>
            <ul className="space-y-2">
              {isAuthenticated ? (
                <>
                  <li><Link to="/dashboard" className="hover:text-rose-400 transition-colors">Active Member Portal</Link></li>
                  <li><Link to="/change-password" className="hover:text-rose-400 transition-colors">Security Settings</Link></li>
                </>
              ) : (
                <>
                  <li><Link to="/login" className="hover:text-rose-400 transition-colors">Sign In</Link></li>
                  <li><Link to="/register" className="hover:text-rose-400 transition-colors">Join Privé Circle</Link></li>
                </>
              )}
              <li><a href="#" className="hover:text-rose-400 transition-colors">Privacy & Terms</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 mt-10 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">
          <div>
            © {new Date().getFullYear()} Siya Vastra Private Limited. All rights reserved.
          </div>
          <div className="flex items-center gap-6">
            <span>Handcrafted with pride in India</span>
            <span>100% Secure Encrypted Transactions</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
