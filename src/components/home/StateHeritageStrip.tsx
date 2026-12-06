import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Compass, Sparkles } from 'lucide-react';
import {
  HERITAGE_REGIONS,
  HeritageRegion,
  INDIAN_STATE_COUTURE,
  IndianStateCouture,
} from '@/data/indianStateCouture';
import { ProductDTO } from '@/services/productService';

interface StateSlide {
  imageUrl: string;
  clothName: string;
  clothType: string;
}

interface StateHeritageCardProps {
  state: IndianStateCouture;
  liveStateProducts: ProductDTO[];
}

const StateHeritageCard: React.FC<StateHeritageCardProps> = ({
  state,
  liveStateProducts,
}) => {
  const slides = useMemo<StateSlide[]>(() => {
    const seenImages = new Set<string>();
    const list: StateSlide[] = [];

    for (const item of state.womensWardrobe) {
      if (item.imageUrl && !seenImages.has(item.imageUrl)) {
        seenImages.add(item.imageUrl);
        list.push({
          imageUrl: item.imageUrl,
          clothName: item.name,
          clothType: `Women · ${item.occasion}`,
        });
      }
    }
    for (const item of state.mensWardrobe) {
      if (item.imageUrl && !seenImages.has(item.imageUrl)) {
        seenImages.add(item.imageUrl);
        list.push({
          imageUrl: item.imageUrl,
          clothName: item.name,
          clothType: `Men · ${item.occasion}`,
        });
      }
    }
    for (const prod of liveStateProducts) {
      const img = prod.imageUrls?.[0];
      if (img && !seenImages.has(img)) {
        seenImages.add(img);
        const audienceLabel =
          prod.audience === 'MEN' ? 'Men' : prod.audience === 'UNISEX' ? 'Unisex' : 'Women';
        list.push({
          imageUrl: img,
          clothName: prod.name,
          clothType: `${audienceLabel} · ${prod.categoryName || 'Heritage Couture'}`,
        });
      }
    }
    return list;
  }, [state, liveStateProducts]);

  const [slideIdx, setSlideIdx] = useState(0);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    setSlideIdx(0);
  }, [state.id]);

  useEffect(() => {
    if (slides.length <= 1 || hovered) return;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 3500);
    return () => window.clearInterval(id);
  }, [slides.length, hovered]);

  const activeSlide = slides.length > 0 ? slides[slideIdx % slides.length] : null;
  const isAvailable = Boolean(state.isAvailable) || slides.length > 0;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative h-[250px] sm:h-[265px] rounded-3xl overflow-hidden border gold-hairline shadow-sm hover:shadow-xl hover:border-amber-500/60 transition-all duration-300 bg-[#f5ede4]"
    >
      {/* Full-Bleed Sliding Outfit Image / Placeholder */}
      <Link to={`/heritage?state=${state.id}`} className="block w-full h-full relative">
        {activeSlide ? (
          <>
            <img
              src={activeSlide.imageUrl}
              alt={`${state.name} — ${activeSlide.clothName}`}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
              loading="lazy"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(24,4,10,0.22) 0%, rgba(24,4,10,0.06) 38%, rgba(24,4,10,0.84) 100%)',
              }}
            />
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 pb-16 text-center quiet-luxury-sandstone relative">
            <div className="flex items-center gap-1.5 mb-2" aria-hidden="true">
              {state.swatches.slice(0, 3).map((hex) => (
                <span
                  key={hex}
                  className="w-4 h-4 rounded-full border-2 border-white shadow-xs ring-1 ring-amber-400/40"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#881337] line-clamp-2">
              {state.cluster}
            </span>
            <p className="text-[11px] font-serif font-semibold text-slate-600 mt-1">
              Collection Not Available for Now
            </p>
            <div
              className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
              style={{
                background: 'linear-gradient(180deg, rgba(24,4,10,0) 0%, rgba(24,4,10,0.58) 100%)',
              }}
            />
          </div>
        )}
      </Link>

      {/* Top Floating Glassmorphic Pills: Region + Availability */}
      <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1.5 pointer-events-none">
        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-black/40 backdrop-blur-md border border-white/20 text-white">
          {state.region} India
        </span>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold backdrop-blur-md border ${
            isAvailable
              ? 'bg-emerald-950/65 border-emerald-300/40 text-emerald-100'
              : 'bg-black/45 border-white/20 text-white/90'
          }`}
        >
          {isAvailable && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
          {isAvailable ? 'Available Now' : 'Not Available Yet'}
        </span>
      </div>

      {/* Slider Prev/Next Controls + Dots */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
            }}
            aria-label={`Previous ${state.name} outfit`}
            className="opacity-0 group-hover:opacity-100 transition-opacity absolute left-2 top-[42%] -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 backdrop-blur-md text-[#881337] flex items-center justify-center shadow-sm cursor-pointer z-10"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setSlideIdx((prev) => (prev + 1) % slides.length);
            }}
            aria-label={`Next ${state.name} outfit`}
            className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-[42%] -translate-y-1/2 w-7 h-7 rounded-full bg-white/85 backdrop-blur-md text-[#881337] flex items-center justify-center shadow-sm cursor-pointer z-10"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className="absolute bottom-[74px] inset-x-0 flex items-center justify-center gap-1 pointer-events-none">
            {slides.slice(0, 6).map((s, idx) => (
              <span
                key={s.imageUrl}
                className={`h-1 rounded-full transition-all ${
                  idx === slideIdx % Math.min(slides.length, 6)
                    ? 'w-3.5 bg-white shadow-xs'
                    : 'w-1.5 bg-white/55'
                }`}
              />
            ))}
          </div>
        </>
      )}

      {/* Compact Glassmorphic Bottom Overlay: State + Active Cloth Name & Type + Arrow */}
      <Link
        to={`/heritage?state=${state.id}`}
        aria-label={`Explore ${state.name}`}
        className="absolute inset-x-2.5 bottom-2.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-3 py-2 text-white flex items-center justify-between gap-2"
      >
        <div className="min-w-0 flex-1">
          <h3 className="text-sm sm:text-[15px] font-serif font-bold leading-tight truncate">
            {state.name}
          </h3>
          <p className="text-[10px] font-semibold text-amber-200 truncate leading-tight mt-0.5">
            {activeSlide ? activeSlide.clothName : 'Not Available for Now'}
          </p>
          <p className="text-[9px] text-rose-100/85 truncate leading-tight">
            {activeSlide ? activeSlide.clothType : state.giTags[0]}
          </p>
        </div>
        <span className="w-7 h-7 rounded-full bg-white/90 text-[#881337] flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
          <ArrowRight className="w-3.5 h-3.5" />
        </span>
      </Link>
    </div>
  );
};

interface StateHeritageStripProps {
  products?: ProductDTO[];
}

export const StateHeritageStrip: React.FC<StateHeritageStripProps> = ({ products = [] }) => {
  const [selectedRegion, setSelectedRegion] = useState<'All' | HeritageRegion>('All');

  const visibleStates = useMemo(() => {
    const pool =
      selectedRegion === 'All'
        ? INDIAN_STATE_COUTURE
        : INDIAN_STATE_COUTURE.filter((s) => s.region === selectedRegion);
    return pool.slice(0, 8);
  }, [selectedRegion]);

  return (
    <section
      aria-label="Heritage of India Shop by State"
      className="quiet-luxury-ivory border-b gold-hairline py-8 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-[#881337]">
              <Compass className="w-3.5 h-3.5 text-amber-600" />
              Weaves of India · Live Heritage Collections
            </span>
            <h2 className="mt-0.5 text-xl sm:text-2xl font-serif font-bold text-slate-900">
              Traditional Couture by <em className="italic font-serif text-[#881337]">Indian State</em>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {HERITAGE_REGIONS.map((region) => {
              const active = region === selectedRegion;
              return (
                <button
                  key={region}
                  type="button"
                  onClick={() => setSelectedRegion(region)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#881337] text-white shadow-sm'
                      : 'bg-white border gold-hairline text-slate-700 hover:border-[#881337] hover:text-[#881337]'
                  }`}
                >
                  {region}
                </button>
              );
            })}
            <Link
              to="/heritage"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-amber-50 hover:bg-amber-100 text-[#881337] border border-amber-300/70 text-xs font-bold transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Full Heritage Atlas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {visibleStates.map((state) => {
            const stateProducts = products.filter(
              (p) => p.originState && p.originState.toLowerCase() === state.name.toLowerCase()
            );
            return (
              <StateHeritageCard
                key={state.id}
                state={state}
                liveStateProducts={stateProducts}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};
