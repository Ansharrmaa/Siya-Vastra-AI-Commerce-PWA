import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Eye,
  Heart,
  Search,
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
} from '@/data/indianStateCouture';
import { ProductDTO, productService } from '@/services/productService';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import {
  getTrackedStockAlertProductIds,
  markProductAlertTracked,
} from '@/services/stockAlertService';
import { buildSnapshotFromProduct } from '@/services/guestCartService';

export const HeritageAtlasPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStateParam = (searchParams.get('state') || '').toLowerCase();

  const [selectedRegion, setSelectedRegion] = useState<'All' | HeritageRegion>('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeStateId, setActiveStateId] = useState<string>(() => {
    const found = INDIAN_STATE_COUTURE.find((s) => s.id === initialStateParam);
    return found ? found.id : INDIAN_STATE_COUTURE[0].id;
  });

  const [allProducts, setAllProducts] = useState<ProductDTO[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);
  const [notifyProduct, setNotifyProduct] = useState<ProductDTO | null>(null);
  const [trackedAlertIds, setTrackedAlertIds] = useState<Set<number>>(() =>
    getTrackedStockAlertProductIds()
  );

  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const { itemQuantities, addToCart } = useCart();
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
    setLoadingProducts(true);
    productService
      .getProducts({ sort: 'top_rated' })
      .then((res) => {
        if (mounted) setAllProducts(Array.isArray(res) ? res : []);
      })
      .catch(() => {
        if (mounted) setAllProducts([]);
      })
      .finally(() => {
        if (mounted) setLoadingProducts(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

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

  const { matchedProducts, isDirectMatch } = useMemo(() => {
    if (allProducts.length === 0) {
      return { matchedProducts: [] as ProductDTO[], isDirectMatch: false };
    }
    const keywords = activeState.catalogKeywords.map((k) => k.toLowerCase());
    const direct = allProducts.filter((prod) => {
      const haystack = `${prod.name} ${prod.description || ''} ${prod.categoryName || ''}`.toLowerCase();
      return keywords.some((kw) => haystack.includes(kw));
    });
    if (direct.length > 0) {
      return { matchedProducts: direct.slice(0, 3), isDirectMatch: true };
    }
    return { matchedProducts: allProducts.slice(0, 3), isDirectMatch: false };
  }, [allProducts, activeState]);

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
        {/* Editorial Hero Header */}
        <section className="quiet-luxury-sandstone border-b gold-hairline py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto space-y-5">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#881337]">
                  <Compass className="w-3.5 h-3.5 text-amber-600" />
                  Weaves of India · Interactive Heritage Atlas
                </span>
                <h1 className="mt-1 text-3xl sm:text-4xl font-serif font-bold text-slate-900">
                  State-by-State <em className="italic font-serif text-[#881337]">Couture Archive</em>
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl">
                  Explore GI-tagged handlooms, royal silhouettes, and regional weaving clusters across{' '}
                  {INDIAN_STATE_COUTURE.length} Indian states — curated for both Women&apos;s and Men&apos;s ceremonial wardrobes.
                </p>
              </div>

              {/* Search by state / GI craft */}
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

            {/* Region Filter Pills */}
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

        {/* Two-Column Interactive Workspace */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Map + State List */}
            <div className="lg:col-span-5 space-y-4">
              <IndiaHeritageMap
                states={INDIAN_STATE_COUTURE}
                activeStateId={activeState.id}
                onSelectState={selectState}
              />

              <div className="rounded-3xl bg-white border gold-hairline p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif font-bold text-sm text-slate-900">
                    Select a State
                  </h2>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {filteredStates.length} state{filteredStates.length === 1 ? '' : 's'}
                  </span>
                </div>

                {filteredStates.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">
                    No states match &ldquo;{searchTerm}&rdquo;. Try clearing your search.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[340px] overflow-y-auto pr-1">
                    {filteredStates.map((state) => {
                      const selected = state.id === activeState.id;
                      return (
                        <button
                          key={state.id}
                          type="button"
                          onClick={() => selectState(state.id)}
                          className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                            selected
                              ? 'border-[#881337] bg-[#881337]/5 shadow-xs'
                              : 'border-slate-100 hover:border-amber-400/60 hover:bg-[#fcfaf7]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif font-bold text-sm text-slate-900">
                              {state.name}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f5ede4] text-[#881337]">
                              {state.region}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                            {state.tagline}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: State Couture Dossier */}
            <div className="lg:col-span-7 rounded-3xl bg-white border gold-hairline p-5 sm:p-7 space-y-6 shadow-sm">
              {/* Dossier Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b gold-hairline">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#881337]">
                    {activeState.region} India · {activeState.cluster}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-1">
                    {activeState.name} <em className="italic font-serif text-[#881337]">Couture Dossier</em>
                  </h2>
                </div>

                {/* Signature Color Swatches */}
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

              {/* GI-Tag Pills */}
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

              {/* Heritage Story */}
              <p className="text-sm text-slate-600 leading-relaxed">
                {activeState.story}
              </p>

              {/* Women's & Men's Traditional Wear Split Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl quiet-luxury-ivory border gold-hairline p-4 space-y-2">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#881337]">
                    Women&apos;s Traditional Wear
                  </span>
                  <h3 className="font-serif font-bold text-base text-slate-900 leading-snug">
                    {activeState.women.title}
                  </h3>
                  <div className="text-xs text-slate-600 space-y-1 pt-1">
                    <p>
                      <strong className="text-slate-800">Fabric:</strong> {activeState.women.fabric}
                    </p>
                    <p>
                      <strong className="text-slate-800">Motifs:</strong> {activeState.women.motifs}
                    </p>
                    <p>
                      <strong className="text-slate-800">Occasion:</strong> {activeState.women.occasion}
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl quiet-luxury-ivory border gold-hairline p-4 space-y-2">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#881337]">
                    Men&apos;s Traditional Wear
                  </span>
                  <h3 className="font-serif font-bold text-base text-slate-900 leading-snug">
                    {activeState.men.title}
                  </h3>
                  <div className="text-xs text-slate-600 space-y-1 pt-1">
                    <p>
                      <strong className="text-slate-800">Fabric:</strong> {activeState.men.fabric}
                    </p>
                    <p>
                      <strong className="text-slate-800">Motifs:</strong> {activeState.men.motifs}
                    </p>
                    <p>
                      <strong className="text-slate-800">Occasion:</strong> {activeState.men.occasion}
                    </p>
                  </div>
                </div>
              </div>

              {/* Ask Siya CTA */}
              <div className="rounded-2xl quiet-luxury-sandstone border gold-hairline p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#881337] shrink-0" />
                  <p className="text-xs text-slate-700">
                    Want styling advice or custom drape pairing for{' '}
                    <strong className="text-slate-900">{activeState.name}</strong> couture?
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

              {/* Matching Live Catalog Creations */}
              <div className="space-y-3 pt-2 border-t gold-hairline">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {isDirectMatch
                      ? `Shop Matching ${activeState.name} Creations`
                      : `Curated Atelier Pairings for ${activeState.name}`}
                  </h3>
                  <Link
                    to={`/customerhome?q=${encodeURIComponent(activeState.catalogKeywords[0] || activeState.name)}#product-catalog`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#881337] hover:underline"
                  >
                    <span>Browse Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {loadingProducts ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-48 rounded-2xl champagne-shimmer border gold-hairline" />
                    ))}
                  </div>
                ) : matchedProducts.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">
                    Explore our full boutique catalog for bespoke {activeState.name} ensembles.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {matchedProducts.map((prod) => {
                      const img = prod.imageUrls?.[0] || '/images/sarees/banarasi-emerald.jpg';
                      const isFav = wishlistIds.includes(prod.id);
                      return (
                        <div
                          key={prod.id}
                          className="group rounded-2xl bg-[#fcfaf7] border gold-hairline p-2.5 flex flex-col justify-between gap-2 hover:shadow-md transition-all"
                        >
                          <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#f5ede4]">
                            <Link to={`/products/${prod.id}`} className="block w-full h-full">
                              <img
                                src={img}
                                alt={prod.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                loading="lazy"
                              />
                            </Link>
                            <div className="absolute top-2 right-2 flex flex-col gap-1">
                              {!isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => toggleWishlist(prod.id)}
                                  aria-label={`Wishlist ${prod.name}`}
                                  className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:text-red-500 shadow-xs cursor-pointer"
                                >
                                  <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-red-500 text-red-500' : ''}`} />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setQuickViewProduct(prod)}
                                aria-label={`Quick view ${prod.name}`}
                                className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-slate-700 hover:text-[#881337] shadow-xs cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="px-0.5 space-y-1">
                            <Link to={`/products/${prod.id}`} className="block">
                              <p className="font-serif font-bold text-xs text-slate-900 line-clamp-2 group-hover:text-[#881337]">
                                {prod.name}
                              </p>
                            </Link>
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-serif font-bold text-[#881337]">
                                ₹{Number(prod.price).toLocaleString('en-IN')}
                              </span>
                              {(prod.reviewCount ?? 0) > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700">
                                  {Number(prod.averageRating || 0).toFixed(1)}
                                  <Star className="w-2.5 h-2.5 fill-emerald-700 text-emerald-700" />
                                </span>
                              )}
                            </div>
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
