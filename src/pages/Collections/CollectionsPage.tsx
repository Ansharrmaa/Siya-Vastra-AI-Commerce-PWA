import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  ShoppingBag,
  Heart,
  ArrowLeft,
  ShieldCheck,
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
  Star,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { NotifyMeModal } from '@/components/common/NotifyMeModal';
import { QuickViewModal } from '@/components/common/QuickViewModal';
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
];

type PriceBand = 'all' | 'under15k' | '15to35k' | 'above35k' | 'haute55k';
type SortOption = 'default' | 'price_asc' | 'price_desc' | 'newest' | 'top_rated';

const parsePriceBand = (val: string | null): PriceBand => {
  if (val === 'under15k' || val === '15to35k' || val === 'above35k' || val === 'haute55k') {
    return val;
  }
  return 'all';
};

const parseSortOption = (val: string | null): SortOption => {
  if (val === 'price_asc' || val === 'price_desc' || val === 'newest' || val === 'top_rated') {
    return val;
  }
  return 'default';
};

export const CollectionsPage: React.FC = () => {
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
  const urlPriceBandParam = searchParams.get('priceBand');
  const urlSortParam = searchParams.get('sort');
  const urlMaxPriceParam = searchParams.get('maxPrice') || '';
  const urlCategoryIdParam = searchParams.get('categoryId');

  const [categories, setCategories] = useState<CategoryDTO[]>(FALLBACK_CATEGORIES);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(() => {
    const parsed = urlCategoryIdParam ? Number(urlCategoryIdParam) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  });
  const [selectedAudience, setSelectedAudience] = useState<'ALL' | AudienceSegment>(() =>
    urlAudienceParam === 'WOMEN' || urlAudienceParam === 'MEN' || urlAudienceParam === 'UNISEX'
      ? urlAudienceParam
      : 'ALL'
  );
  const [selectedOccasion, setSelectedOccasion] = useState<string>(() => urlOccasionParam || 'All');
  const [priceBand, setPriceBand] = useState<PriceBand>(() => parsePriceBand(urlPriceBandParam));
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>(() => parseSortOption(urlSortParam));
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);
  const [products, setProducts] = useState<ProductDTO[]>(FALLBACK_PRODUCTS);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);

  const [cartToast, setCartToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [addingProductId, setAddingProductId] = useState<number | null>(null);
  const [notifyProduct, setNotifyProduct] = useState<ProductDTO | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [trackedAlertIds, setTrackedAlertIds] = useState<Set<number>>(() =>
    getTrackedStockAlertProductIds()
  );

  // Sync URL query params when arriving from HomePage / AppHeader / NavbarSearch
  useEffect(() => {
    if (urlAudienceParam === 'WOMEN' || urlAudienceParam === 'MEN' || urlAudienceParam === 'UNISEX') {
      setSelectedAudience(urlAudienceParam);
    } else if (!urlAudienceParam) {
      setSelectedAudience('ALL');
    }

    setSelectedOccasion(urlOccasionParam || 'All');
    setPriceBand(parsePriceBand(urlPriceBandParam));
    setSortBy(parseSortOption(urlSortParam));

    if (urlCategoryIdParam) {
      const parsed = Number(urlCategoryIdParam);
      setSelectedCategoryId(Number.isFinite(parsed) && parsed > 0 ? parsed : null);
    }
  }, [urlAudienceParam, urlOccasionParam, urlPriceBandParam, urlSortParam, urlCategoryIdParam]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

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

  const handleResetFilters = () => {
    setSelectedCategoryId(null);
    setSelectedAudience('ALL');
    setSelectedOccasion('All');
    setPriceBand('all');
    setInStockOnly(false);
    setSortBy('default');
    setSearchParams({}, { replace: true });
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

  return (
    <div className="min-h-screen flex flex-col selection:bg-maroon-800 selection:text-white bg-[#faf8f6]">
      <AppHeader />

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
        <section id="product-catalog" className="quiet-luxury-ivory py-10 sm:py-14 px-4 sm:px-6 lg:px-8 border-b gold-hairline">
          <div className="max-w-7xl mx-auto">
            {/* Breadcrumb & Back to Atelier Home */}
            <div className="mb-4">
              <Link
                to="/customerhome"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#881337] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Atelier Home</span>
              </Link>
            </div>

            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-rose-900/10">
              <div>
                <span className="inline-flex items-center gap-1.5 text-maroon-800 text-xs font-bold tracking-widest uppercase">
                  <TrendingUp className="w-3.5 h-3.5 text-maroon-700" />
                  {selectedCategoryId === null
                    ? 'Women & Men Atelier Collections'
                    : categories.find((c) => c.id === selectedCategoryId)?.name || 'Filtered'}
                </span>
                <h1 className="text-3xl font-serif font-bold text-slate-900 mt-1">
                  Royal Couture for Women &amp; Men
                </h1>
              </div>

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
                    <span>Privé Pricing &amp; Immediate Dispatch</span>
                  </div>
                )}
              </div>
            </div>

            {/* Two-Column Filter & Sort Architecture */}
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
                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-serif font-bold text-slate-900 flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-[#881337]" />
                      <span>Filters</span>
                    </h2>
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
                    selectedOccasion !== 'All' ||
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
                          <span>&ldquo;{debouncedQuery}&rdquo;</span>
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
                      {selectedOccasion !== 'All' && (
                        <button
                          type="button"
                          onClick={() => setSelectedOccasion('All')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[11px] font-semibold text-[#881337] cursor-pointer"
                        >
                          <span>{selectedOccasion}</span>
                          <X className="w-3 h-3" />
                        </button>
                      )}
                      {selectedCategoryId !== null && (
                        <button
                          type="button"
                          onClick={() => setSelectedCategoryId(null)}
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

                {/* Filter Group 1: Wardrobe */}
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

                {/* Filter Group 2: Occasion */}
                <div className="p-4 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Occasion
                  </div>
                  <div className="space-y-1">
                    {['All', 'Bridal', 'Festive & Diwali', 'Puja & Temple', 'Wedding Guest'].map(
                      (occ) => {
                        const active = selectedOccasion === occ;
                        return (
                          <button
                            key={occ}
                            type="button"
                            onClick={() => setSelectedOccasion(occ)}
                            className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                              active
                                ? 'bg-rose-50 text-[#881337] font-bold'
                                : 'text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <span>{occ === 'All' ? 'All Occasions' : occ}</span>
                            {active && <Check className="w-3.5 h-3.5 text-[#881337]" />}
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Filter Group 3: Categories */}
                <div className="p-4 space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Categories
                  </div>
                  <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryId(null)}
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
                          onClick={() => setSelectedCategoryId(cat.id)}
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

                {/* Filter Group 4: Price Range */}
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

                {/* Filter Group 5: Availability */}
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

              {/* Right Main Catalog */}
              <div className="lg:col-span-9 space-y-5">
                <div className="bg-white rounded-2xl border border-rose-100 px-4 sm:px-5 pt-3.5 pb-0 shadow-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 font-medium">
                      Showing <strong className="text-slate-900">{products.length}</strong> curated{' '}
                      {products.length === 1 ? 'creation' : 'creations'}
                      {debouncedQuery && (
                        <span>
                          {' '}
                          for <strong className="text-[#881337]">&ldquo;{debouncedQuery}&rdquo;</strong>
                        </span>
                      )}
                    </span>
                  </div>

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

                {isLoadingProducts ? (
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
                ) : products.length === 0 ? (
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

                              <button
                                type="button"
                                onClick={() => setQuickViewProduct(product)}
                                className="absolute bottom-2.5 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-[#881337] text-[11px] font-bold shadow-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer border border-rose-200"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Quick View</span>
                              </button>
                            </div>

                            <div className="px-1 space-y-2">
                              <div className="pt-0.5">
                                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-[#881337]/10 text-[#881337] border border-[#881337]/15">
                                  {product.categoryName}
                                </span>
                              </div>

                              <Link to={`/products/${product.id}`} className="block">
                                <h3 className="font-serif font-bold text-slate-900 text-sm line-clamp-2 group-hover:text-maroon-800 transition-colors leading-snug">
                                  {product.name}
                                </h3>
                              </Link>
                            </div>
                          </div>

                          <div className="px-1 pt-3 mt-3 border-t gold-hairline flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-base font-bold font-serif text-maroon-900">
                                ₹{Number(product.price).toLocaleString('en-IN')}
                              </span>
                              {(product.reviewCount ?? 0) > 0 && (
                                <Link
                                  to={`/products/${product.id}#patron-reviews`}
                                  aria-label={`Rated ${Number(product.averageRating || 0).toFixed(1)} out of 5 across ${product.reviewCount} reviews`}
                                  className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold hover:bg-emerald-800 transition-colors"
                                >
                                  <span>{Number(product.averageRating || 0).toFixed(1)}</span>
                                  <Star className="w-2.5 h-2.5 fill-white text-white" />
                                  <span className="opacity-90 ml-0.5">({product.reviewCount})</span>
                                </Link>
                              )}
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
                                  {addingProductId === product.id ? 'Adding...' : 'Add to Cart'}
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
        onSubscribed={(_productId, msg) => {
          setTrackedAlertIds(getTrackedStockAlertProductIds());
          setCartToast({ message: msg, type: 'success' });
          setTimeout(() => setCartToast(null), 4000);
        }}
      />

      <SiteFooter
        onSelectCollection={(target) => {
          setSelectedAudience(target.audience || 'ALL');
          setSelectedOccasion(target.occasion || 'All');
          setSelectedCategoryId(null);
          const next = new URLSearchParams();
          if (target.audience && target.audience !== 'ALL') next.set('audience', target.audience);
          if (target.occasion && target.occasion !== 'All') next.set('occasion', target.occasion);
          if (target.query) next.set('q', target.query);
          setSearchParams(next, { replace: true });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
};
