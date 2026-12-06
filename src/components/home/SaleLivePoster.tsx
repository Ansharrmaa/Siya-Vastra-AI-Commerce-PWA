import React from 'react';
import { ChevronRight, Crown, Sparkles } from 'lucide-react';

interface SaleLivePosterProps {
  onShopNow: (audience?: 'ALL' | 'WOMEN' | 'MEN') => void;
}

export const SaleLivePoster: React.FC<SaleLivePosterProps> = ({ onShopNow }) => {
  return (
    <section
      aria-label="Siya Vastra Royal Couture Sale Is Live"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2"
    >
      <div className="relative overflow-hidden rounded-3xl border border-amber-300/35 shadow-xl bg-[#3d0717]">
        {/* Generated Royal Maroon & Gold Runway Backdrop */}
        <img
          src="/images/banners/sale-live-banner.jpg"
          alt="Siya Vastra Royal Couture Runway Sale"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(61,7,23,0.92) 0%, rgba(107,15,43,0.72) 50%, rgba(61,7,23,0.92) 100%)',
          }}
        />

        <div className="relative z-10 px-5 sm:px-10 py-6 sm:py-8 flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
          {/* Left Royal Seal */}
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl rotate-3 bg-gradient-to-br from-[#fef3c7] via-[#fde68a] to-[#d97706] p-0.5 shadow-lg shrink-0">
              <div className="w-full h-full rounded-[14px] bg-[#50071f] flex flex-col items-center justify-center px-2 text-center border border-amber-200/40">
                <Crown className="w-4 h-4 text-amber-300 mb-0.5" />
                <span className="text-[9px] font-bold uppercase tracking-widest text-amber-200">
                  End of Season
                </span>
                <span className="text-xs sm:text-sm font-serif font-black text-white leading-tight">
                  ROYAL SALE
                </span>
              </div>
            </div>

            <div className="text-left">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-300/15 border border-amber-300/35 text-[10px] font-bold uppercase tracking-widest text-amber-200">
                <Sparkles className="w-3 h-3 text-amber-300" />
                Limited Atelier Event
              </span>
              <p className="mt-1.5 text-xs sm:text-sm text-rose-100/90 max-w-xs">
                Bridal Lehengas, Banarasi Silks &amp; Royal Menswear Sherwanis · Extra{' '}
                <strong className="text-amber-200">₹1,500 OFF</strong> with{' '}
                <code className="px-1.5 py-0.5 rounded bg-white/10 text-amber-200 font-mono text-[11px]">
                  PRIVE1500
                </code>
              </p>
            </div>
          </div>

          {/* Centerpiece SALE IS LIVE Marquee */}
          <div className="flex flex-col items-center">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.35em] text-rose-100/90">
              Siya Vastra Couture
            </span>
            <h2 className="mt-0.5 text-3xl sm:text-5xl font-serif font-black tracking-tight bg-gradient-to-b from-[#fffbeb] via-[#fde68a] to-[#d97706] bg-clip-text text-transparent drop-shadow-sm">
              SALE IS LIVE
            </h2>
          </div>

          {/* Right Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => onShopNow('ALL')}
              className="inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white text-[#881337] hover:bg-amber-50 text-xs sm:text-sm font-extrabold shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              <span>Shop Now</span>
              <ChevronRight className="w-4 h-4 rounded-full bg-[#881337] text-white p-0.5" />
            </button>
            <button
              type="button"
              onClick={() => onShopNow('WOMEN')}
              className="px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-amber-200/30 text-amber-100 text-xs font-bold transition-colors cursor-pointer"
            >
              Women&apos;s
            </button>
            <button
              type="button"
              onClick={() => onShopNow('MEN')}
              className="px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-amber-200/30 text-amber-100 text-xs font-bold transition-colors cursor-pointer"
            >
              Men&apos;s
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
