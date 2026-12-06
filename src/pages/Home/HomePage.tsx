import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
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
  SlidersHorizontal,
  X,
  Bell,
  Eye,
  Crown,
  Star,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { HeroShowcaseCarousel, HeroSlideAction } from '@/components/common/HeroShowcaseCarousel';
import { RoyalFestiveDealsSection, FestiveFilterAction } from '@/components/home/RoyalFestiveDealsSection';
import { SaleLivePoster } from '@/components/home/SaleLivePoster';
import { OccasionBentoLookbook } from '@/components/home/OccasionBentoLookbook';
import { SideDealsDrawer } from '@/components/common/SideDealsDrawer';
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
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const {
    addToCart: addToCartContext,
    itemQuantities,
    updateCartQuantity,
    openMiniBag,
  } = useCart();
  const { wishlistIds, toggleWishlist: togglePersistedWishlist } = useWishlist();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const debouncedQuery = (searchParams.get('q') || '').trim();
  const urlAudienceParam = (searchParams.get('audience') || '').toUpperCase();
  const urlOccasionParam = searchParams.get('occasion') || '';
  const urlSortParam = searchParams.get('sort') || '';
  const urlMaxPriceParam = searchParams.get('maxPrice') || '';

  const [categories, setCategories] = useState<CategoryDTO[]>(FALLBACK_CATEGORIES);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);
  const [selectedAudience, setSelectedAudience] = useState<'ALL' | AudienceSegment>(() =>
    urlAudienceParam === 'WOMEN' || urlAudienceParam === 'MEN' || urlAudienceParam === 'UNISEX'
      ? urlAudienceParam
      : 'ALL'
  );
  const [selectedOccasion, setSelectedOccasion] = useState<string>(() => urlOccasionParam || 'All');
  const [priceBand, setPriceBand] = useState<'all' | 'under15k' | '15to35k' | 'above35k' | 'haute55k'>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'newest' | 'top_rated'>(() =>
    urlSortParam === 'price_asc' ||
    urlSortParam === 'price_desc' ||
    urlSortParam === 'newest' ||
    urlSortParam === 'top_rated'
      ? urlSortParam
      : 'default'
  );
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);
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

  // Sync NavbarSearch quick-jumps & scope selection from URL parameters cleanly
  useEffect(() => {
    if (urlAudienceParam === 'WOMEN' || urlAudienceParam === 'MEN' || urlAudienceParam === 'UNISEX') {
      setSelectedAudience(urlAudienceParam);
    } else if (searchParams.has('audience')) {
      setSelectedAudience('ALL');
    }

    if (urlOccasionParam) {
      setSelectedOccasion(urlOccasionParam);
    }

    if (
      urlSortParam === 'price_asc' ||
      urlSortParam === 'price_desc' ||
      urlSortParam === 'newest' ||
      urlSortParam === 'top_rated'
    ) {
      setSortBy(urlSortParam);
    }
  }, [urlAudienceParam, urlOccasionParam, urlSortParam, searchParams]);

  // Scroll cleanly to catalog when arriving from another page with #product-catalog or ?q=
  useEffect(() => {
    if (debouncedQuery && window.location.hash === '#product-catalog') {
      const el = document.getElementById('product-catalog');
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [debouncedQuery]);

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
          priceBand === '15to35k'
            ? 15000
            : priceBand === 'above35k'
              ? 35000
              : priceBand === 'haute55k'
                ? 55000
                : undefined;
        const parsedUrlMax =
          urlMaxPriceParam && !Number.isNaN(Number(urlMaxPriceParam))
            ? Number(urlMaxPriceParam)
            : undefined;
        const maxPrice =
          priceBand === 'under15k'
            ? 15000
            : priceBand === '15to35k'
              ? 35000
              : parsedUrlMax;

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
    urlMaxPriceParam,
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
    setPriceBand('all');
    setInStockOnly(false);
    setSortBy('default');
    if (
      searchParams.get('q') ||
      searchParams.get('audience') ||
      searchParams.get('occasion') ||
      searchParams.get('sort') ||
      searchParams.get('maxPrice')
    ) {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      next.delete('audience');
      next.delete('occasion');
      next.delete('sort');
      next.delete('maxPrice');
      setSearchParams(next, { replace: true });
    }
  };

  const handleHeroSlideAction = (type: HeroSlideAction['type']) => {
    const next = new URLSearchParams(searchParams);
    if (type === 'DEAL') {
      setSelectedCategoryId(null);
      setSelectedAudience('ALL');
      setSelectedOccasion('All');
      next.set('q', 'Banarasi');
    } else if (type === 'FESTIVAL') {
      setSelectedCategoryId(null);
      setSelectedAudience('ALL');
      setSelectedOccasion('Festive & Diwali');
      next.delete('q');
    } else {
      setSelectedCategoryId(null);
      setSelectedAudience('ALL');
      setSelectedOccasion('All');
      next.delete('q');
      setSortBy('newest');
    }
    setSearchParams(next, { replace: true });
    const el = document.getElementById('product-catalog');
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth' });
    }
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
                  Shop pure silk sarees, bridal lehengas, and men’s wedding sherwanis—handcrafted by Indian artisans with free shipping &amp; easy 7-day returns.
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
                  ) : isAdmin ? (
                    <Link
                      to="/admin/dashboard"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white hover:bg-rose-50 text-rose-950 font-semibold text-sm transition-all shadow-sm border border-rose-200/80"
                    >
                      <span>Open Admin Console</span>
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

              {/* Right Hero Visual — Auto-Advancing Promo Slideshow */}
              <div className="lg:col-span-5 relative">
                <HeroShowcaseCarousel onSelectSlideAction={handleHeroSlideAction} />
              </div>
            </div>
          </div>
        </section>

        {/* ================= 2.25 ROYAL SALE IS LIVE POSTER ================= */}
        <SaleLivePoster
          onShopNow={(audience = 'ALL') => {
            setSelectedCategoryId(null);
            setSelectedAudience(audience);
            setSelectedOccasion('All');
            document.getElementById('product-catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* ================= 2.5 ROYAL FESTIVE DEALS, STORY CIRCLES & TRENDING ================= */}
        <RoyalFestiveDealsSection
          products={products}
          onApplyFilter={(action: FestiveFilterAction) => {
            const next = new URLSearchParams(searchParams);
            setSelectedCategoryId(null);
            if (action.audience) setSelectedAudience(action.audience);
            if (action.occasion) setSelectedOccasion(action.occasion);
            if (action.priceBand) setPriceBand(action.priceBand);
            if (action.sort) setSortBy(action.sort);
            if (action.query) {
              next.set('q', action.query);
            } else {
              next.delete('q');
            }
            setSearchParams(next, { replace: true });
            document.getElementById('product-catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <SideDealsDrawer
          onShopOffers={() => {
            setSelectedCategoryId(null);
            setSelectedAudience('ALL');
            setSelectedOccasion('Festive & Diwali');
            document.getElementById('product-catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* ================= 2.75 EDITORIAL SHOP BY OCCASION BENTO LOOKBOOK ================= */}
        <OccasionBentoLookbook
          onSelectLook={(filter) => {
            setSelectedCategoryId(null);
            if (filter.audience) setSelectedAudience(filter.audience);
            if (filter.occasion) setSelectedOccasion(filter.occasion);
            document.getElementById('product-catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* ================= 3. PRODUCT LIST SECTION ================= */}
        <section id="product-catalog" className="quiet-luxury-ivory py-16 px-4 sm:px-6 lg:px-8 border-b gold-hairline">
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

            {/* Flipkart-Style Two-Column Filter & Sort Architecture */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Mobile Filter Drawer Toggle */}
              <div className="lg:hidden flex items-center justify-between bg-white rounded-2xl border border-rose-100 px-4 py-3 shadow-xs">
                <span className="text-xs font-bold text-slate-800">
                  Showing <strong className="text-[#881337]">{products.length}</strong> creations
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-[#881337] text-xs font-bold border border-rose-200 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{mobileFiltersOpen ? 'Hide Filters' : 'Filters'}</span>
                </button>
              </div>

              {/* Left Sticky Filter Sidebar */}
              <aside
                aria-label="Catalog Filters"
                className={`${
                  mobileFiltersOpen ? 'block' : 'hidden lg:block'
                } lg:col-span-3 bg-white rounded-2xl border border-rose-100 shadow-xs lg:sticky lg:top-24 divide-y divide-rose-100/80`}
              >
                {/* Sidebar Header + Clear All */}
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-serif font-bold text-slate-900 flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-[#881337]" />
                      <span>Filters</span>
                    </h3>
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
                        className="text-[11px] font-bold uppercase tracking-wider text-[#881337] hover:underline cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {/* Active Filter Dismiss Chips */}
                  {(selectedCategoryId !== null ||
                    selectedAudience !== 'ALL' ||
                    debouncedQuery !== '' ||
                    priceBand !== 'all' ||
                    inStockOnly) && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {debouncedQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            const next = new URLSearchParams(searchParams);
                            next.delete('q');
                            setSearchParams(next, { replace: true });
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[11px] font-semibold text-[#881337] cursor-pointer"
                        >
                          <span>"{debouncedQuery}"</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {selectedAudience !== 'ALL' && (
                        <button
                          type="button"
                          onClick={() => setSelectedAudience('ALL')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[11px] font-semibold text-[#881337] cursor-pointer"
                        >
                          <span>{selectedAudience === 'MEN' ? 'Men' : selectedAudience === 'WOMEN' ? 'Women' : 'Unisex'}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {selectedCategoryId !== null && (
                        <button
                          type="button"
                          onClick={() => handleSelectCategory(null)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[11px] font-semibold text-[#881337] cursor-pointer"
                        >
                          <span>{categories.find((c) => c.id === selectedCategoryId)?.name || 'Category'}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {priceBand !== 'all' && (
                        <button
                          type="button"
                          onClick={() => setPriceBand('all')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[11px] font-semibold text-[#881337] cursor-pointer"
                        >
                          <span>
                            {priceBand === 'under15k'
                              ? 'Under ₹15k'
                              : priceBand === '15to35k'
                                ? '₹15k–₹35k'
                                : priceBand === 'above35k'
                                  ? 'Luxury ₹35k+'
                                  : 'Haute ₹55k+'}
                          </span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {inStockOnly && (
                        <button
                          type="button"
                          onClick={() => setInStockOnly(false)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[11px] font-semibold text-[#881337] cursor-pointer"
                        >
                          <span>In Stock</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Filter Group 1: Wardrobe (Women / Men / Unisex) */}
                <div className="p-4 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Wardrobe
                  </div>
                  <div role="tablist" aria-label="Shop by Wardrobe" className="space-y-1">
                    {(
                      [
                        { id: 'ALL', label: 'All Couture' },
                        { id: 'WOMEN', label: 'Women' },
                        { id: 'MEN', label: 'Men' },
                        { id: 'UNISEX', label: 'Heirloom Shawls & Stoles' },
                      ] as const
                    ).map((seg) => {
                      const active = selectedAudience === seg.id;
                      return (
                        <button
                          key={seg.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedAudience(seg.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#881337] text-white'
                              : 'text-slate-700 hover:bg-rose-50/70'
                          }`}
                        >
                          <span>{seg.label}</span>
                          {active && <Check className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filter Group 2: Categories */}
                <div className="p-4 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Categories
                  </div>
                  <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                    <button
                      type="button"
                      onClick={() => handleSelectCategory(null)}
                      className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                        selectedCategoryId === null
                          ? 'bg-rose-50 text-[#881337] font-bold'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>All Creations</span>
                      {selectedCategoryId === null && <Check className="w-3.5 h-3.5 text-[#881337]" />}
                    </button>
                    {categories.map((cat) => {
                      const active = selectedCategoryId === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleSelectCategory(cat.id)}
                          className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                            active
                              ? 'bg-rose-50 text-[#881337] font-bold'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span className="truncate pr-2">{cat.name}</span>
                          {active && <Check className="w-3.5 h-3.5 text-[#881337] flex-shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filter Group 3: Price Range */}
                <div className="p-4 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Price Range
                  </div>
                  <div className="space-y-1">
                    {(
                      [
                        { id: 'all', label: 'All Prices' },
                        { id: 'under15k', label: 'Under ₹15,000' },
                        { id: '15to35k', label: '₹15,000 – ₹35,000' },
                        { id: 'above35k', label: 'Luxury ₹35,000+' },
                        { id: 'haute55k', label: 'Haute Couture ₹55,000+' },
                      ] as const
                    ).map((band) => {
                      const active = priceBand === band.id;
                      return (
                        <button
                          key={band.id}
                          type="button"
                          onClick={() => setPriceBand(band.id)}
                          className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                            active
                              ? 'bg-rose-50 text-[#881337] font-bold'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          <span>{band.label}</span>
                          {active && <Check className="w-3.5 h-3.5 text-[#881337]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filter Group 4: Availability */}
                <div className="p-4 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Availability
                  </div>
                  <label className="flex items-center gap-2.5 px-2 py-1 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="w-4 h-4 accent-[#881337] rounded cursor-pointer"
                    />
                    <span>Exclude Out of Stock</span>
                  </label>
                </div>
              </aside>

              {/* Right Main Catalog: Flipkart-style Sort By Underline Bar + 3-Column Grid */}
              <div className="lg:col-span-9 space-y-5">
                {/* Clean Flipkart Sort & Summary Header Strip */}
                <div className="bg-white rounded-2xl border border-rose-100 px-4 sm:px-5 pt-3.5 pb-0 shadow-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 font-medium">
                      Showing <strong className="text-slate-900">{products.length}</strong> curated{' '}
                      {products.length === 1 ? 'creation' : 'creations'}
                      {debouncedQuery && (
                        <span>
                          {' '}
                          for <strong className="text-[#881337]">"{debouncedQuery}"</strong>
                        </span>
                      )}
                    </span>
                  </div>

                  {/* Horizontal Sort By Tabs */}
                  <div
                    role="tablist"
                    aria-label="Sort products"
                    className="flex items-center gap-5 sm:gap-7 overflow-x-auto no-scrollbar border-t border-rose-50 pt-2.5"
                  >
                    <span className="text-xs font-bold text-slate-800 whitespace-nowrap pb-2.5">
                      Sort By
                    </span>
                    {(
                      [
                        { id: 'default', label: 'Featured' },
                        { id: 'top_rated', label: 'Top Rated' },
                        { id: 'price_asc', label: 'Price -- Low to High' },
                        { id: 'price_desc', label: 'Price -- High to Low' },
                        { id: 'newest', label: 'Newest First' },
                      ] as const
                    ).map((opt) => {
                      const active = sortBy === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSortBy(opt.id)}
                          className={`pb-2.5 text-xs whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                            active
                              ? 'border-[#881337] text-[#881337] font-bold'
                              : 'border-transparent text-slate-600 hover:text-[#881337] font-medium'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Warm Champagne Shimmer Loading Skeletons */}
                {isLoadingProducts && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <div
                        key={n}
                        className="rounded-3xl bg-white p-3 border gold-hairline space-y-3"
                        aria-label="Loading couture creation"
                      >
                        <div className="aspect-[3/4] rounded-2xl champagne-shimmer" />
                        <div className="h-3 w-24 rounded-full champagne-shimmer" />
                        <div className="h-4 w-5/6 rounded-full champagne-shimmer" />
                        <div className="h-5 w-1/3 rounded-full champagne-shimmer" />
                      </div>
                    ))}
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
                      Try selecting another filter or clear your search query.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-4 px-4 py-2 rounded-xl btn-maroon-solid text-xs font-semibold cursor-pointer"
                    >
                      View All Products
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => {
                  const isFavorited = wishlistIds.includes(product.id);
                  const displayImage =
                    product.imageUrls && product.imageUrls.length > 0
                      ? product.imageUrls[0]
                      : '/images/sarees/banarasi-emerald.jpg';
                  const hoverSecondImage =
                    product.imageUrls && product.imageUrls.length > 1
                      ? product.imageUrls[1]
                      : null;

                  return (
                    <div
                      key={product.id}
                      className="group bg-white rounded-3xl p-3 flex flex-col justify-between border gold-hairline shadow-sm hover:shadow-xl hover:border-amber-500/50 transition-all duration-300"
                    >
                      <div>
                        {/* Product Image with Zoom + 2nd-Photo Crossfade */}
                        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-3.5 bg-[#f5ede4]">
                          <Link to={`/products/${product.id}`} className="block w-full h-full">
                            <img
                              src={displayImage}
                              alt={product.name}
                              className={`w-full h-full object-cover transition-all duration-500 ${
                                hoverSecondImage
                                  ? 'group-hover:opacity-0 group-hover:scale-105'
                                  : 'group-hover:scale-105'
                              }`}
                              loading="lazy"
                            />
                            {hoverSecondImage && (
                              <img
                                src={hoverSecondImage}
                                alt={`${product.name} alternate view`}
                                className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                                loading="lazy"
                              />
                            )}
                          </Link>

                          {/* Wishlist & Quick View Floating Actions */}
                          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
                            {!isAdmin && (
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
                            )}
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

                        {/* Product Title & Info (Minimalist Density) */}
                        <div className="px-1 space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#881337] text-white">
                              {product.categoryName}
                            </span>
                            {Number(product.price) >= 50000 && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-950 text-amber-200 border border-amber-400/50 inline-flex items-center gap-0.5">
                                <Crown className="w-2.5 h-2.5 text-amber-300" />
                                Haute Atelier
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>Stock: {product.stock} units</span>
                            <div className="flex items-center gap-1.5">
                              {(product.reviewCount ?? 0) > 0 && (
                                <Link
                                  to={`/products/${product.id}#patron-reviews`}
                                  aria-label={`Rated ${Number(product.averageRating || 0).toFixed(1)} out of 5 across ${product.reviewCount} reviews`}
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[10px] font-bold hover:bg-emerald-800 transition-colors"
                                >
                                  <span>{Number(product.averageRating || 0).toFixed(1)}</span>
                                  <Star className="w-2.5 h-2.5 fill-white text-white" />
                                  <span className="opacity-90 ml-0.5">({product.reviewCount})</span>
                                </Link>
                              )}
                              <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.2 rounded">
                                Silk Mark
                              </span>
                            </div>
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

                        {isAdmin ? (
                          <Link
                            to="/admin/dashboard"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 text-[11px] font-bold transition-colors"
                            title="Ordering disabled for Admin accounts"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                            <span>Admin Preview</span>
                          </Link>
                        ) : (itemQuantities[product.id] || 0) > 0 ? (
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
            </div>
          </div>
        </section>

        {/* ================= RECENTLY VIEWED COUTURE ================= */}
        <RecentlyViewedRail liveCatalog={products} />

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

      {/* 4. Luxury Maison Footer */}
      <SiteFooter
        onSelectCollection={(target) => {
          setSelectedAudience(target.audience || 'ALL');
          setSelectedOccasion(target.occasion || 'All');
          setSelectedCategoryId(null);
          if (target.query) {
            setSearchParams({ q: target.query });
          } else {
            setSearchParams({});
          }
          document.getElementById('product-catalog')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    </div>
  );
};
