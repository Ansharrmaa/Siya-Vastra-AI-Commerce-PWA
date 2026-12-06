import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Sparkles } from 'lucide-react';
import {
  HERITAGE_REGIONS,
  HeritageRegion,
  INDIAN_STATE_COUTURE,
} from '@/data/indianStateCouture';

export const StateHeritageStrip: React.FC = () => {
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
      className="quiet-luxury-ivory border-b gold-hairline py-14 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#881337]">
              <Compass className="w-3.5 h-3.5 text-amber-600" />
              Weaves of India · {INDIAN_STATE_COUTURE.length} Heritage States
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-serif font-bold text-slate-900">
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
          {visibleStates.map((state) => (
            <Link
              key={state.id}
              to={`/heritage?state=${state.id}`}
              className="group rounded-3xl bg-white border gold-hairline p-4 flex flex-col justify-between gap-3 shadow-sm hover:shadow-xl hover:border-amber-500/60 hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#881337]/10 text-[#881337]">
                    {state.region} India
                  </span>
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {state.swatches.slice(0, 3).map((hex) => (
                      <span
                        key={hex}
                        className="w-2.5 h-2.5 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900 group-hover:text-[#881337] transition-colors">
                    {state.name}
                  </h3>
                  <p className="text-[11px] font-medium text-amber-800/90 mt-0.5">
                    {state.cluster}
                  </p>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {state.tagline}
                </p>
              </div>

              <div className="pt-2.5 border-t gold-hairline flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-500 truncate max-w-[165px]">
                  {state.giTags[0]}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#881337] group-hover:translate-x-0.5 transition-transform shrink-0">
                  <span>Explore</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};
