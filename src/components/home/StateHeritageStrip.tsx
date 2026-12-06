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
      className="group rounded-2xl bg-gradient-to-b from-white to-[#fdf9f3] border gold-hairline p-2.5 flex flex-col justify-between gap-2 shadow-sm hover:shadow-xl hover:border-amber-500/60 hover:-translate-y-0.5 transition-all duration-300"
    >
      <div className="space-y-2">
        {/* Top Row: Region + Availability Badge */}
        <div className="flex items-center justify-between gap-1.5">
          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-[#881337]/10 text-[#881337]">
            {state.region} India
          </span>
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold ${
              isAvailable
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/90 shadow-2xs'
                : 'bg-[#f5ede4] text-slate-600 border gold-hairline'
            }`}
          >
            {isAvailable && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
            {isAvailable ? 'Available Now' : 'Not Available Yet'}
          </span>
        </div>

        {/* Compact Sliding Outfit Image Carousel Inside Each State Card */}
        <div className="relative h-40 sm:h-44 rounded-xl overflow-hidden bg-[#f5ede4] border gold-hairline">
          <Link to={`/heritage?state=${state.id}`} className="block w-full h-full relative">
            {activeSlide ? (
              <>
                <img
                  src={activeSlide.imageUrl}
                  alt={`${state.name} — ${activeSlide.clothName}`}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
              </>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center quiet-luxury-sandstone relative">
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
              </div>
            )}
          </Link>

          {slides.length > 1 && (
            <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-black/55 backdrop-blur-xs text-white text-[9px] font-semibold pointer-events-none">
              {(slideIdx % slides.length) + 1}/{slides.length}
            </span>
          )}

          {/* Slider Prev/Next Controls on Hover */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length);
                }}
                aria-label={`Previous ${state.name} outfit`}
                className="opacity-0 group-hover:opacity-100 transition-opacity absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm text-[#881337] flex items-center justify-center shadow-sm cursor-pointer"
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
                className="opacity-0 group-hover:opacity-100 transition-opacity absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm text-[#881337] flex items-center justify-center shadow-sm cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Slide Dot Indicators */}
              <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-1 pointer-events-none">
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
        </div>

        {/* State Title + Craft Cluster */}
        <div>
          <Link to={`/heritage?state=${state.id}`} className="block">
            <h3 className="font-serif font-bold text-base text-slate-900 group-hover:text-[#881337] transition-colors leading-snug">
              {state.name}
            </h3>
          </Link>
          <p className="text-[10px] font-medium text-amber-800/90 mt-0.5 truncate">
            {state.cluster}
          </p>
        </div>
      </div>

      {/* Bottom Bar: Active Cloth Name & Type + Explore Link */}
      <Link
        to={`/heritage?state=${state.id}`}
        className="pt-2 border-t gold-hairline flex items-center justify-between gap-2 text-[11px]"
      >
        <div className="min-w-0 flex-1">
          {activeSlide ? (
            <>
              <p className="font-bold text-slate-800 truncate">{activeSlide.clothName}</p>
              <p className="text-[10px] text-slate-500 truncate">{activeSlide.clothType}</p>
            </>
          ) : (
            <>
              <p className="font-semibold text-slate-600 truncate">Not Available for Now</p>
              <p className="text-[10px] text-slate-400 truncate">{state.giTags[0]}</p>
            </>
          )}
        </div>
        <span className="inline-flex items-center gap-1 font-bold text-[#881337] group-hover:translate-x-0.5 transition-transform shrink-0">
          <span>Explore</span>
          <ArrowRight className="w-3 h-3" />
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
