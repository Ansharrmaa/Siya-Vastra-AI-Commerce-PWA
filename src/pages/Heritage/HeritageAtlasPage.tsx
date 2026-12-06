import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Eye,
  Heart,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { IndiaHeritageMap } from '@/components/heritage/IndiaHeritageMap';
import { QuickViewModal } from '@/components/common/QuickViewModal';
import { NotifyMeModal } from '@/components/common/NotifyMeModal';
import {
  HERITAGE_REGIONS,
  HeritageRegion,
  INDIAN_STATE_COUTURE,
  IndianStateCouture,
  StateGarmentItem,
} from '@/data/indianStateCouture';
import { ProductDTO, productService } from '@/services/productService';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { buildSnapshotFromProduct } from '@/services/guestCartService';
import {
  getTrackedStockAlertProductIds,
  markProductAlertTracked,
} from '@/services/stockAlertService';

type WardrobeTab = 'ALL' | 'WOMEN' | 'MEN';

const GarmentCard: React.FC<{
  item: StateGarmentItem;
  liveProduct?: ProductDTO;
  genderLabel: 'Women' | 'Men';
  stateName: string;
  isAdmin: boolean;
  inCartQty: number;
  isAdding: boolean;
  isWishlisted: boolean;
  onAddToBag: (product: ProductDTO) => void;
  onStepQuantity: (product: ProductDTO, nextQty: number) => void;
  onQuickView: (product: ProductDTO) => void;
  onToggleWishlist: (productId: number) => void;
  onStyleWithSiya: (item: StateGarmentItem) => void;
}> = ({
  item,
  liveProduct,
  genderLabel,
  stateName,
  isAdmin,
  inCartQty,
  isAdding,
  isWishlisted,
  onAddToBag,
  onStepQuantity,
  onQuickView,
  onToggleWishlist,
  onStyleWithSiya,
}) => {
  const displayImage = liveProduct?.imageUrls?.[0] || item.imageUrl;
  const displayPrice = liveProduct ? Number(liveProduct.price) : item.priceInr;
  const outOfStock = liveProduct ? liveProduct.stock <= 0 : false;

  const imageBlock = (
    <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#f5ede4] border gold-hairline">
      {displayImage ? (
        <img
          src={displayImage}
          alt={item.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-4 text-center relative"
          style={{
            background: `linear-gradient(145deg, ${item.swatchHex}22 0%, #f5ede4 55%, ${item.swatchHex}33 100%)`,
          }}
        >
          <div
            className="w-12 h-12 rounded-full border-2 border-white shadow-md mb-2.5"
            style={{ backgroundColor: item.swatchHex }}
          />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#881337]">
            {stateName}
          </span>
          <p className="font-serif font-bold text-xs text-slate-800 mt-1 leading-snug line-clamp-2">
            {item.pattern}
          </p>
        </div>
      )}

      <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-bold text-[#881337] border gold-hairline">
        {genderLabel}
      </span>

      {liveProduct && (
        <div className="absolute top-2 right-2 flex flex-col gap-1">
          {!isAdmin && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onToggleWishlist(liveProduct.id);
              }}
              aria-label={`Save ${item.name} to wishlist`}
              className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:text-red-500 shadow-xs cursor-pointer"
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onQuickView(liveProduct);
            }}
            aria-label={`Quick view ${item.name}`}
            className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:text-[#881337] shadow-xs cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="group rounded-2xl bg-white border gold-hairline p-3 flex flex-col justify-between gap-2.5 shadow-2xs hover:shadow-lg hover:border-amber-500/60 transition-all duration-300">
      <div className="space-y-2">
        {liveProduct ? (
          <Link to={`/products/${liveProduct.id}`} className="block">
            {imageBlock}
          </Link>
        ) : (
          imageBlock
        )}

        <div className="space-y-1 px-0.5">
          {liveProduct ? (
            <Link to={`/products/${liveProduct.id}`} className="block">
              <h4 className="font-serif font-bold text-xs sm:text-sm text-slate-900 line-clamp-2 leading-snug group-hover:text-[#881337] transition-colors">
                {item.name}
              </h4>
            </Link>
          ) : (
            <h4 className="font-serif font-bold text-xs sm:text-sm text-slate-900 line-clamp-2 leading-snug">
              {item.name}
            </h4>
          )}
          <p className="text-[11px] text-slate-600 line-clamp-1">
            <strong className="text-slate-800">Pattern:</strong> {item.pattern}
          </p>
          <p className="text-[11px] text-slate-500 line-clamp-1">
            <strong className="text-slate-700">Fabric:</strong> {item.fabric}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t gold-hairline flex items-center justify-between gap-2 px-0.5">
        <div>
          <div className="text-sm font-serif font-bold text-[#881337]">
            ₹{displayPrice.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] text-slate-400 truncate max-w-[100px]">
            {item.occasion}
          </div>
        </div>

        {liveProduct && !isAdmin ? (
          inCartQty > 0 ? (
            <div className="inline-flex items-center border border-rose-300 rounded-full bg-rose-50/80 overflow-hidden">
              <button
                type="button"
                disabled={isAdding}
                onClick={() => onStepQuantity(liveProduct, inCartQty - 1)}
                className="p-1.5 text-[#881337] hover:bg-rose-100 cursor-pointer"
                aria-label={`Decrease quantity for ${item.name}`}
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="px-2 text-[11px] font-bold text-[#881337]">{inCartQty}</span>
              <button
                type="button"
                disabled={isAdding || inCartQty >= liveProduct.stock}
                onClick={() => onAddToBag(liveProduct)}
                className="p-1.5 text-[#881337] hover:bg-rose-100 cursor-pointer"
                aria-label={`Increase quantity for ${item.name}`}
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isAdding || outOfStock}
              onClick={() => onAddToBag(liveProduct)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#881337] hover:bg-[#6b0f2c] disabled:opacity-50 text-white text-[10px] font-bold shadow-2xs transition-colors cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>{outOfStock ? 'Sold Out' : 'Add to Bag'}</span>
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={() => onStyleWithSiya(item)}
            className="px-2.5 py-1.5 rounded-full bg-[#f5ede4] hover:bg-[#881337] text-[#881337] hover:text-white text-[10px] font-bold border gold-hairline transition-colors cursor-pointer shrink-0"
          >
            Style with Siya
          </button>
        )}
      </div>
    </div>
  );
};

export const HeritageAtlasPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStateParam = (searchParams.get('state') || '').toLowerCase();

  const [selectedRegion, setSelectedRegion] = useState<'All' | HeritageRegion>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [wardrobeTab, setWardrobeTab] = useState<WardrobeTab>('ALL');
  const [activeStateId, setActiveStateId] = useState<string>(() => {
    const found = INDIAN_STATE_COUTURE.find((s) => s.id === initialStateParam);
    return found ? found.id : INDIAN_STATE_COUTURE[0].id;
  });

  const [catalogProducts, setCatalogProducts] = useState<ProductDTO[]>([]);
  const [addingId, setAddingId] = useState<number | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [notifyProduct, setNotifyProduct] = useState<ProductDTO | null>(null);
  const [trackedAlertIds, setTrackedAlertIds] = useState<Set<number>>(() =>
    getTrackedStockAlertProductIds()
  );

  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const { itemQuantities, addToCart, updateCartQuantity } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const param = (searchParams.get('state') || '').toLowerCase();
    if (param && INDIAN_STATE_COUTURE.some((s) => s.id === param)) {
      setActiveStateId(param);
    }
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    productService
      .getProducts({ includeStateArchive: true })
      .then((res) => {
        if (mounted && Array.isArray(res)) {
          setCatalogProducts(res);
        }
      })
      .catch(() => {
        if (mounted) setCatalogProducts([]);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const productByName = useMemo(() => {
    const map = new Map<string, ProductDTO>();
    for (const prod of catalogProducts) {
      if (prod.name) {
        map.set(prod.name.trim().toLowerCase(), prod);
      }
    }
    return map;
  }, [catalogProducts]);

  const filteredStates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return INDIAN_STATE_COUTURE.filter((state) => {
      const regionMatch = selectedRegion === 'All' || state.region === selectedRegion;
      if (!regionMatch) return false;
      if (!q) return true;
      return (
        state.name.toLowerCase().includes(q) ||
        state.cluster.toLowerCase().includes(q) ||
        state.tagline.toLowerCase().includes(q) ||
        state.giTags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedRegion, searchTerm]);

  const activeState: IndianStateCouture = useMemo(() => {
    return (
      INDIAN_STATE_COUTURE.find((s) => s.id === activeStateId) ||
      filteredStates[0] ||
      INDIAN_STATE_COUTURE[0]
    );
  }, [activeStateId, filteredStates]);

  const selectState = (id: string) => {
    setActiveStateId(id);
    setSearchParams({ state: id }, { replace: true });
  };

  const handleRegionChange = (region: 'All' | HeritageRegion) => {
    setSelectedRegion(region);
    const matching =
      region === 'All'
        ? INDIAN_STATE_COUTURE
        : INDIAN_STATE_COUTURE.filter((s) => s.region === region);
    if (matching.length > 0 && !matching.some((s) => s.id === activeStateId)) {
      selectState(matching[0].id);
    }
  };

  const handleAddToBag = async (product: ProductDTO) => {
    setAddingId(product.id);
    try {
      await addToCart(product.id, 1, undefined, buildSnapshotFromProduct(product));
    } finally {
      setAddingId(null);
    }
  };

  const handleStepQuantity = async (product: ProductDTO, nextQty: number) => {
    setAddingId(product.id);
    try {
      await updateCartQuantity(product.id, nextQty);
    } finally {
      setAddingId(null);
    }
  };

  const handleAskSiyaAboutState = () => {
    window.dispatchEvent(
      new CustomEvent('sv:ask-siya', {
        detail: {
          prompt: `Tell me about traditional couture from ${activeState.name} (${activeState.cluster}) and suggest matching pieces.`,
        },
      })
    );
  };

  const handleStyleItem = (item: StateGarmentItem) => {
    window.dispatchEvent(
      new CustomEvent('sv:ask-siya', {
        detail: {
          prompt: `How should I style the ${activeState.name} "${item.name}" (${item.pattern}, ${item.fabric}) for ${item.occasion}?`,
        },
      })
    );
  };

  return (
    <div className="min-h-screen flex flex-col quiet-luxury-ivory">
      <AppHeader />

      <main className="flex-1">
        {/* Top Editorial Header + Region Pills */}
        <section className="quiet-luxury-sandstone border-b gold-hairline py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#881337]">
                  <Compass className="w-3.5 h-3.5 text-amber-600" />
                  Weaves of India · Interactive Heritage Atlas
                </span>
                <h1 className="mt-1 text-3xl sm:text-4xl font-serif font-bold text-slate-900">
                  State-by-State <em className="italic font-serif text-[#881337]">Couture Archive</em>
                </h1>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search state, weave, or GI tag..."
                  aria-label="Search Indian states or traditional crafts"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-full bg-white border gold-hairline text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1">
              {HERITAGE_REGIONS.map((region) => {
                const active = region === selectedRegion;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => handleRegionChange(region)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#881337] text-white shadow-sm'
                        : 'bg-white border gold-hairline text-slate-700 hover:border-[#881337] hover:text-[#881337]'
                    }`}
                  >
                    {region}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ROW 1: LEFT = STATE-DIVIDED MAP | RIGHT = ALL TEXT & DOSSIER */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Side: Interactive State-Divided India Map Only */}
            <div className="lg:col-span-5 flex flex-col">
              <IndiaHeritageMap
                states={INDIAN_STATE_COUTURE}
                activeStateId={activeState.id}
                onSelectState={selectState}
              />
            </div>

            {/* Right Side: All Editorial Text, GI Tags, Tradition & Pattern Analysis */}
            <div className="lg:col-span-7 rounded-3xl bg-white border gold-hairline p-5 sm:p-7 flex flex-col justify-between gap-5 shadow-sm">
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b gold-hairline">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#881337]">
                      {activeState.region} India · {activeState.cluster}
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-1">
                      {activeState.name} <em className="italic font-serif text-[#881337]">Couture Dossier</em>
                    </h2>
                  </div>

                  <div className="flex items-center gap-1.5 pt-1" title="Signature Regional Palette">
                    {activeState.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="w-6 h-6 rounded-full border border-black/15 shadow-xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activeState.giTags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#f5ede4] text-[#881337] border gold-hairline"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {activeState.story}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl quiet-luxury-ivory border gold-hairline p-4 space-y-1.5">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#881337]">
                      Women&apos;s Tradition &amp; Patterns
                    </span>
                    <h3 className="font-serif font-bold text-base text-slate-900 leading-snug">
                      {activeState.women.title}
                    </h3>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">Fabric:</strong> {activeState.women.fabric}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">Motifs:</strong> {activeState.women.motifs}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">Occasion:</strong> {activeState.women.occasion}
                    </p>
                  </div>

                  <div className="rounded-2xl quiet-luxury-ivory border gold-hairline p-4 space-y-1.5">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#881337]">
                      Men&apos;s Tradition &amp; Patterns
                    </span>
                    <h3 className="font-serif font-bold text-base text-slate-900 leading-snug">
                      {activeState.men.title}
                    </h3>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">Fabric:</strong> {activeState.men.fabric}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">Motifs:</strong> {activeState.men.motifs}
                    </p>
                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">Occasion:</strong> {activeState.men.occasion}
                    </p>
                  </div>
                </div>
              </div>

              {/* States (18) Selector Box on Right to Match Map Height */}
              <div className="rounded-2xl quiet-luxury-ivory border gold-hairline p-3.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <span>States ({filteredStates.length})</span>
                  <span className="text-[#881337]">{selectedRegion}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {filteredStates.map((state) => {
                    const selected = state.id === activeState.id;
                    return (
                      <button
                        key={state.id}
                        type="button"
                        onClick={() => selectState(state.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#881337] text-white shadow-2xs'
                            : 'bg-white border gold-hairline text-slate-700 hover:border-[#881337]'
                        }`}
                      >
                        {state.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl quiet-luxury-sandstone border gold-hairline p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#881337] shrink-0" />
                  <p className="text-xs text-slate-700">
                    Explore bespoke draping &amp; styling for{' '}
                    <strong className="text-slate-900">{activeState.name}</strong> heritage attire.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAskSiyaAboutState}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#881337] hover:bg-[#6b0f2c] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Ask Siya about {activeState.name}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ROW 2: FULL-WIDTH BELOW BOTH SIDES — CLOTHS ONLY (5 WOMEN + 5 MEN FOR THIS STATE) */}
        <section
          aria-label={`${activeState.name} Traditional Dresses`}
          className="quiet-luxury-sandstone border-t gold-hairline py-10 px-4 sm:px-6 lg:px-8 mt-4"
        >
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b gold-hairline pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#881337]">
                  {activeState.name} Exclusive Wardrobe · 10 Researched Silhouettes
                </span>
                <h3 className="text-2xl font-serif font-bold text-slate-900 mt-1">
                  Traditional Attire of <em className="italic font-serif text-[#881337]">{activeState.name}</em>
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {(
                  [
                    { key: 'ALL', label: `All (${activeState.womensWardrobe.length + activeState.mensWardrobe.length})` },
                    { key: 'WOMEN', label: `Women's (${activeState.womensWardrobe.length})` },
                    { key: 'MEN', label: `Men's (${activeState.mensWardrobe.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setWardrobeTab(tab.key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      wardrobeTab === tab.key
                        ? 'bg-[#881337] text-white shadow-2xs'
                        : 'bg-white border gold-hairline text-slate-700 hover:border-[#881337]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
                <Link
                  to={`/customerhome?q=${encodeURIComponent(activeState.name)}#product-catalog`}
                  className="hidden md:inline-flex items-center gap-1 pl-2 text-xs font-bold text-[#881337] hover:underline"
                >
                  <span>Shop Store</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {(wardrobeTab === 'ALL' || wardrobeTab === 'WOMEN') && (
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#881337]">
                  Women&apos;s Traditional Couture ({activeState.womensWardrobe.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {activeState.womensWardrobe.map((item) => {
                    const liveProduct = productByName.get(item.name.trim().toLowerCase());
                    return (
                      <GarmentCard
                        key={item.id}
                        item={item}
                        liveProduct={liveProduct}
                        genderLabel="Women"
                        stateName={activeState.name}
                        isAdmin={isAdmin}
                        inCartQty={liveProduct ? itemQuantities[liveProduct.id] || 0 : 0}
                        isAdding={liveProduct ? addingId === liveProduct.id : false}
                        isWishlisted={liveProduct ? wishlistIds.includes(liveProduct.id) : false}
                        onAddToBag={handleAddToBag}
                        onStepQuantity={handleStepQuantity}
                        onQuickView={setQuickViewProduct}
                        onToggleWishlist={toggleWishlist}
                        onStyleWithSiya={handleStyleItem}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            {(wardrobeTab === 'ALL' || wardrobeTab === 'MEN') && (
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#881337]">
                  Men&apos;s Traditional Couture ({activeState.mensWardrobe.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {activeState.mensWardrobe.map((item) => {
                    const liveProduct = productByName.get(item.name.trim().toLowerCase());
                    return (
                      <GarmentCard
                        key={item.id}
                        item={item}
                        liveProduct={liveProduct}
                        genderLabel="Men"
                        stateName={activeState.name}
                        isAdmin={isAdmin}
                        inCartQty={liveProduct ? itemQuantities[liveProduct.id] || 0 : 0}
                        isAdding={liveProduct ? addingId === liveProduct.id : false}
                        isWishlisted={liveProduct ? wishlistIds.includes(liveProduct.id) : false}
                        onAddToBag={handleAddToBag}
                        onStepQuantity={handleStepQuantity}
                        onQuickView={setQuickViewProduct}
                        onToggleWishlist={toggleWishlist}
                        onStyleWithSiya={handleStyleItem}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />

      <QuickViewModal
        product={quickViewProduct}
        inCartQty={quickViewProduct ? itemQuantities[quickViewProduct.id] || 0 : 0}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        isAlertTracked={quickViewProduct ? trackedAlertIds.has(quickViewProduct.id) : false}
        onClose={() => setQuickViewProduct(null)}
        onAddToBag={async (prod, qty, note) => {
          await addToCart(prod.id, qty, note, buildSnapshotFromProduct(prod));
        }}
        onToggleWishlist={(productId) => toggleWishlist(productId)}
        onOpenNotifyMe={(prod) => {
          setQuickViewProduct(null);
          setNotifyProduct(prod);
        }}
      />

      <NotifyMeModal
        product={notifyProduct}
        onClose={() => setNotifyProduct(null)}
        onSubscribed={(pid) => {
          markProductAlertTracked(pid);
          setTrackedAlertIds(getTrackedStockAlertProductIds());
        }}
      />
    </div>
  );
};
