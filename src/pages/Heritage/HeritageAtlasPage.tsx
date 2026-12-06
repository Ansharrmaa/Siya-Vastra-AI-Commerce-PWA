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
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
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
  loadingCatalog: boolean;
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
}> = ({
  item,
  liveProduct,
  loadingCatalog,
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
}) => {
  const displayImage = liveProduct?.imageUrls?.[0] || item.imageUrl;
  const displayPrice = liveProduct ? Number(liveProduct.price) : item.priceInr;
  const outOfStock = liveProduct ? liveProduct.stock <= 0 : false;

  const fallbackPreviewProduct: ProductDTO = liveProduct || {
    id: 0,
    name: item.name,
    description: `${item.pattern} · ${item.fabric} · Crafted for ${item.occasion} (${stateName}).`,
    price: item.priceInr,
    stock: 0,
    categoryName: `${stateName} Couture`,
    categoryId: 0,
    imageUrls: displayImage ? [displayImage] : [],
    audience: genderLabel === 'Women' ? 'WOMEN' : 'MEN',
    occasion: item.occasion,
    originState: stateName,
  };

  const photoContent = (
    <>
      {displayImage ? (
        <img
          src={displayImage}
          alt={item.name}
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      ) : (
        <div
          className="w-full h-full flex flex-col items-center justify-center p-4 text-center"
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
    </>
  );

  return (
    <div className="group rounded-3xl bg-white border gold-hairline p-3 flex flex-col justify-between gap-2.5 shadow-sm hover:shadow-xl hover:border-amber-500/50 transition-all duration-300">
      <div>
        {/* Product Image with Glassmorphic Wishlist & Quick View Overlays */}
        <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-3 bg-[#f5ede4]">
          {liveProduct ? (
            <Link to={`/products/${liveProduct.id}`} className="block w-full h-full">
              {photoContent}
            </Link>
          ) : (
            <div className="w-full h-full">{photoContent}</div>
          )}

          {/* Top-right floating Wishlist & Quick View buttons */}
          <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
            {!isAdmin && liveProduct && (
              <button
                type="button"
                onClick={() => onToggleWishlist(liveProduct.id)}
                aria-label={`Save ${item.name} to wishlist`}
                className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:text-red-500 hover:scale-110 active:scale-95 transition-all shadow-sm cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            )}
            <button
              type="button"
              onClick={() => onQuickView(fallbackPreviewProduct)}
              aria-label={`Quick view ${item.name}`}
              title="Quick View without losing scroll"
              className="w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:text-[#881337] hover:scale-110 active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              <Eye className="w-4 h-4" />
            </button>
          </div>

          {/* Hover Quick View Pill at bottom of photo */}
          <button
            type="button"
            onClick={() => onQuickView(fallbackPreviewProduct)}
            className="absolute bottom-2.5 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-[#881337] text-[11px] font-bold shadow-md flex items-center gap-1.5 whitespace-nowrap cursor-pointer border border-rose-200"
          >
            <Eye className="w-3 h-3" />
            <span>Quick View</span>
          </button>
        </div>

        {/* 1 Crisp Tag + Title (matching main catalog density) */}
        <div className="px-1 space-y-2">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-[#881337]/10 text-[#881337] border border-[#881337]/15">
              {liveProduct?.categoryName || `${stateName} · ${genderLabel}`}
            </span>
          </div>

          {liveProduct ? (
            <Link to={`/products/${liveProduct.id}`} className="block">
              <h4 className="font-serif font-bold text-slate-900 text-sm line-clamp-2 group-hover:text-maroon-800 transition-colors leading-snug">
                {item.name}
              </h4>
            </Link>
          ) : (
            <h4 className="font-serif font-bold text-slate-900 text-sm line-clamp-2 leading-snug">
              {item.name}
            </h4>
          )}
        </div>
      </div>

      {/* Clean Price, Rating & Add to Bag Row */}
      <div className="px-1 pt-3 mt-1 border-t gold-hairline flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-base font-bold font-serif text-[#881337]">
            ₹{displayPrice.toLocaleString('en-IN')}
          </span>
          {(liveProduct?.reviewCount ?? 0) > 0 && (
            <Link
              to={`/products/${liveProduct!.id}#patron-reviews`}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-700 text-white text-[10px] font-bold"
            >
              <span>{Number(liveProduct!.averageRating || 0).toFixed(1)}</span>
              <Star className="w-2.5 h-2.5 fill-white text-white" />
            </Link>
          )}
        </div>

        {isAdmin ? (
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 text-[10px] font-bold transition-colors"
          >
            <ShieldCheck className="w-3 h-3 text-amber-700" />
            <span>Admin</span>
          </Link>
        ) : liveProduct ? (
          inCartQty > 0 ? (
            <div className="inline-flex items-center border border-rose-300 rounded-xl bg-rose-50/70 shadow-sm overflow-hidden">
              <button
                type="button"
                disabled={isAdding}
                onClick={() => onStepQuantity(liveProduct, inCartQty - 1)}
                className="p-1.5 text-[#881337] hover:bg-rose-100 cursor-pointer"
                aria-label={`Decrease quantity for ${item.name}`}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-2 text-xs font-bold text-[#881337]">{inCartQty}</span>
              <button
                type="button"
                disabled={isAdding || inCartQty >= liveProduct.stock}
                onClick={() => onAddToBag(liveProduct)}
                className="p-1.5 text-[#881337] hover:bg-rose-100 cursor-pointer"
                aria-label={`Increase quantity for ${item.name}`}
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isAdding || outOfStock}
              onClick={() => onAddToBag(liveProduct)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#881337] hover:bg-[#6b0f2c] disabled:opacity-50 text-white text-[11px] font-bold shadow-sm transition-colors cursor-pointer shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{outOfStock ? 'Sold Out' : 'Add to Bag'}</span>
            </button>
          )
        ) : (
          <button
            type="button"
            disabled
            title="Catalog syncing with backend"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-slate-100 text-slate-400 text-[10px] font-bold cursor-not-allowed shrink-0"
          >
            <ShoppingBag className="w-3 h-3" />
            <span>{loadingCatalog ? 'Loading...' : 'Syncing'}</span>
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
  const [loadingCatalog, setLoadingCatalog] = useState(true);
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
    setLoadingCatalog(true);
    productService
      .getProducts({ includeStateArchive: true })
      .then((res) => {
        if (mounted && Array.isArray(res)) {
          setCatalogProducts(res);
        }
      })
      .catch(() => {
        if (mounted) setCatalogProducts([]);
      })
      .finally(() => {
        if (mounted) setLoadingCatalog(false);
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

  const { extraWomenEntries, extraMenEntries } = useMemo(() => {
    const existingNames = new Set<string>([
      ...activeState.womensWardrobe.map((w) => w.name.trim().toLowerCase()),
      ...activeState.mensWardrobe.map((m) => m.name.trim().toLowerCase()),
    ]);
    const womenExtra: Array<{ item: StateGarmentItem; live: ProductDTO }> = [];
    const menExtra: Array<{ item: StateGarmentItem; live: ProductDTO }> = [];

    for (const prod of catalogProducts) {
      if (
        !prod.originState ||
        prod.originState.trim().toLowerCase() !== activeState.name.toLowerCase()
      ) {
        continue;
      }
      const key = (prod.name || '').trim().toLowerCase();
      if (!key || existingNames.has(key)) continue;
      existingNames.add(key);

      const garment: StateGarmentItem = {
        id: `db-${prod.id}`,
        name: prod.name,
        pattern: prod.categoryName || activeState.cluster,
        fabric: prod.description || 'Handcrafted Heritage Silk',
        occasion: prod.occasion || 'Festive & Ceremonial',
        priceInr: Number(prod.price),
        swatchHex: activeState.swatches[0] || '#881337',
        imageUrl: prod.imageUrls?.[0],
      };

      if ((prod.audience || '').toUpperCase() === 'MEN') {
        menExtra.push({ item: garment, live: prod });
      } else {
        womenExtra.push({ item: garment, live: prod });
      }
    }
    return { extraWomenEntries: womenExtra, extraMenEntries: menExtra };
  }, [activeState, catalogProducts]);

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

        {/* ROW 1: LEFT = STATE-DIVIDED MAP | RIGHT = ALL TEXT & STATES */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 flex flex-col">
              <IndiaHeritageMap
                states={INDIAN_STATE_COUTURE}
                activeStateId={activeState.id}
                onSelectState={selectState}
              />
            </div>

            <div className="lg:col-span-7 rounded-3xl bg-white border gold-hairline p-5 sm:p-7 flex flex-col justify-between gap-5 shadow-sm">
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b gold-hairline">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#881337]">
                        {activeState.region} India · {activeState.cluster}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          activeState.isAvailable
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-[#f5ede4] text-slate-600 border gold-hairline'
                        }`}
                      >
                        {activeState.isAvailable ? 'Available Now' : 'Not Available for Now'}
                      </span>
                    </div>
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

        {/* ROW 2: FULL-WIDTH BELOW BOTH SIDES — CLOTHS ONLY (CATALOG CARDS) */}
        <section
          aria-label={`${activeState.name} Traditional Dresses`}
          className="quiet-luxury-sandstone border-t gold-hairline py-10 px-4 sm:px-6 lg:px-8 mt-4"
        >
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b gold-hairline pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#881337]">
                  {activeState.name} Exclusive Wardrobe ·{' '}
                  {activeState.womensWardrobe.length +
                    activeState.mensWardrobe.length +
                    extraWomenEntries.length +
                    extraMenEntries.length}{' '}
                  Silhouettes
                </span>
                <h3 className="text-2xl font-serif font-bold text-slate-900 mt-1">
                  Traditional Attire of <em className="italic font-serif text-[#881337]">{activeState.name}</em>
                </h3>
                {!activeState.isAvailable && (
                  <p className="text-xs text-slate-600 mt-1">
                    Full state wardrobe is <strong>not available for now</strong> — curated archive silhouettes below can be tracked via Quick View.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {(
                  [
                    {
                      key: 'ALL',
                      label: `All (${
                        activeState.womensWardrobe.length +
                        activeState.mensWardrobe.length +
                        extraWomenEntries.length +
                        extraMenEntries.length
                      })`,
                    },
                    {
                      key: 'WOMEN',
                      label: `Women's (${activeState.womensWardrobe.length + extraWomenEntries.length})`,
                    },
                    {
                      key: 'MEN',
                      label: `Men's (${activeState.mensWardrobe.length + extraMenEntries.length})`,
                    },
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
                  Women&apos;s Traditional Couture ({activeState.womensWardrobe.length + extraWomenEntries.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {activeState.womensWardrobe.map((item) => {
                    const liveProduct = productByName.get(item.name.trim().toLowerCase());
                    return (
                      <GarmentCard
                        key={item.id}
                        item={item}
                        liveProduct={liveProduct}
                        loadingCatalog={loadingCatalog}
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
                      />
                    );
                  })}
                  {extraWomenEntries.map(({ item, live }) => (
                    <GarmentCard
                      key={item.id}
                      item={item}
                      liveProduct={live}
                      loadingCatalog={loadingCatalog}
                      genderLabel={live.audience === 'UNISEX' ? 'Women' : 'Women'}
                      stateName={activeState.name}
                      isAdmin={isAdmin}
                      inCartQty={itemQuantities[live.id] || 0}
                      isAdding={addingId === live.id}
                      isWishlisted={wishlistIds.includes(live.id)}
                      onAddToBag={handleAddToBag}
                      onStepQuantity={handleStepQuantity}
                      onQuickView={setQuickViewProduct}
                      onToggleWishlist={toggleWishlist}
                    />
                  ))}
                </div>
              </div>
            )}

            {(wardrobeTab === 'ALL' || wardrobeTab === 'MEN') && (
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-[#881337]">
                  Men&apos;s Traditional Couture ({activeState.mensWardrobe.length + extraMenEntries.length})
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {activeState.mensWardrobe.map((item) => {
                    const liveProduct = productByName.get(item.name.trim().toLowerCase());
                    return (
                      <GarmentCard
                        key={item.id}
                        item={item}
                        liveProduct={liveProduct}
                        loadingCatalog={loadingCatalog}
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
                      />
                    );
                  })}
                  {extraMenEntries.map(({ item, live }) => (
                    <GarmentCard
                      key={item.id}
                      item={item}
                      liveProduct={live}
                      loadingCatalog={loadingCatalog}
                      genderLabel="Men"
                      stateName={activeState.name}
                      isAdmin={isAdmin}
                      inCartQty={itemQuantities[live.id] || 0}
                      isAdding={addingId === live.id}
                      isWishlisted={wishlistIds.includes(live.id)}
                      onAddToBag={handleAddToBag}
                      onStepQuantity={handleStepQuantity}
                      onQuickView={setQuickViewProduct}
                      onToggleWishlist={toggleWishlist}
                    />
                  ))}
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
          if (!prod.id) return;
          await addToCart(prod.id, qty, note, buildSnapshotFromProduct(prod));
        }}
        onToggleWishlist={(productId) => {
          if (productId) toggleWishlist(productId);
        }}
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
