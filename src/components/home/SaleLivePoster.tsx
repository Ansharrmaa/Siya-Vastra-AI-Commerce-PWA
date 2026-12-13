import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Crown, Sparkles } from 'lucide-react';

interface SaleLivePosterProps {
  onShopNow: (audience?: 'ALL' | 'WOMEN' | 'MEN') => void;
}

const ROTATING_HIGHLIGHTS = [
  'Bridal Lehengas, Banarasi Silks & Royal Menswear Sherwanis',
  '10% Extra Savings on Pure Silk Sarees · Code SILK10',
  'Complimentary Insured Pan-India Express Delivery & Bespoke Fit',
];

const MARQUEE_ITEMS = [
  'END OF SEASON ROYAL SALE',
  'EXTRA ₹1,500 OFF · CODE PRIVE1500',
  'PURE SILK SAREES 10% OFF · CODE SILK10',
  'HERITAGE ATLAS · 8 LIVE STATES',
  'COMPLIMENTARY BESPOKE TAILORING',
  'INSURED EXPRESS PAN-INDIA DELIVERY',
];

export const SaleLivePoster: React.FC<SaleLivePosterProps> = ({ onShopNow }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState<boolean>(
    () => typeof window === 'undefined' || typeof IntersectionObserver === 'undefined'
  );
  const [scrollTilt, setScrollTilt] = useState<number>(0);
  const [highlightIdx, setHighlightIdx] = useState<number>(0);

  // Trigger dynamic entrance animation when user scrolls onto the banner
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
          }
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Subtle scroll-linked parallax tilt while scrolling past the poster
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const el = sectionRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerOffset = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        const clamped = Math.max(-1, Math.min(1, centerOffset));
        setScrollTilt(Number((clamped * 4).toFixed(2)));
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Cycle rotating atelier highlight copy
  useEffect(() => {
    const timer = window.setInterval(() => {
      setHighlightIdx((prev) => (prev + 1) % ROTATING_HIGHLIGHTS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Siya Vastra Royal Couture Sale Is Live"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2"
    >
      <div
        className={`relative overflow-hidden rounded-3xl border border-amber-300/40 shadow-xl bg-[#3d0717] transition-all duration-700 ease-out ${
          inView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.98]'
        }`}
      >
        {/* Generated Royal Maroon & Gold Runway Backdrop with Subtle Scroll Parallax */}
        <img
          src="/images/banners/sale-live-banner.jpg"
          alt="Siya Vastra Royal Couture Runway Sale"
          style={{ transform: `scale(1.06) translateY(${scrollTilt * -2}px)` }}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75 transition-transform duration-300 ease-out"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(61,7,23,0.92) 0%, rgba(107,15,43,0.72) 50%, rgba(61,7,23,0.92) 100%)',
          }}
        />

        {/* Continuous Luxury Gold Shimmer Sweep */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/15 to-transparent animate-gold-sweep"
        />

        <div className="relative z-10 px-5 sm:px-10 pt-6 sm:pt-7 pb-5 flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
          {/* Left Floating Royal Seal + Live Rotating Offer */}
          <div
            className={`flex items-center gap-4 transition-all duration-700 delay-100 ${
              inView ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'
            }`}
          >
            <div
              style={{ transform: `rotate(${3 - scrollTilt}deg)` }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#fef3c7] via-[#fde68a] to-[#d97706] p-0.5 shadow-lg shrink-0 transition-transform duration-300 animate-royal-float"
            >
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
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <Sparkles className="w-3 h-3 text-amber-300" />
                Limited Atelier Event
              </span>
              <p className="mt-1.5 text-xs sm:text-sm text-rose-100/95 max-w-xs transition-opacity duration-500">
                {ROTATING_HIGHLIGHTS[highlightIdx]} · Extra{' '}
                <strong className="text-amber-200">₹1,500 OFF</strong> with{' '}
                <code className="px-1.5 py-0.5 rounded bg-white/10 text-amber-200 font-mono text-[11px]">
                  PRIVE1500
                </code>
              </p>
            </div>
          </div>

          {/* Centerpiece SALE IS LIVE Marquee */}
          <div
            className={`flex flex-col items-center transition-all duration-700 delay-150 ${
              inView ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
          >
            <span className="text-xs sm:text-sm font-bold uppercase tracking-[0.35em] text-rose-100/90">
              Siya Vastra Couture
            </span>
            <h2 className="mt-0.5 text-3xl sm:text-5xl font-serif font-black tracking-tight bg-gradient-to-b from-[#fffbeb] via-[#fde68a] to-[#d97706] bg-clip-text text-transparent drop-shadow-sm">
              SALE IS LIVE
            </h2>
          </div>

          {/* Right Action CTAs */}
          <div
            className={`flex flex-wrap items-center justify-center gap-2.5 transition-all duration-700 delay-200 ${
              inView ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
            }`}
          >
            <button
              type="button"
              onClick={() => onShopNow('ALL')}
              className="group relative overflow-hidden inline-flex items-center gap-1.5 px-6 py-3 rounded-full bg-white text-[#881337] hover:bg-amber-50 text-xs sm:text-sm font-extrabold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-amber-300/30 cursor-pointer"
            >
              <span>Shop Now</span>
              <ChevronRight className="w-4 h-4 rounded-full bg-[#881337] text-white p-0.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              type="button"
              onClick={() => onShopNow('WOMEN')}
              className="px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-amber-200/30 text-amber-100 text-xs font-bold transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              Women&apos;s
            </button>
            <button
              type="button"
              onClick={() => onShopNow('MEN')}
              className="px-3.5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-amber-200/30 text-amber-100 text-xs font-bold transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              Men&apos;s
            </button>
          </div>
        </div>

        {/* Continuous Moving Luxury Ticker Strip */}
        <div className="relative z-10 border-t border-amber-200/20 bg-black/25 backdrop-blur-xs py-1.5 overflow-hidden">
          <div className="animate-atelier-marquee text-[10px] font-bold uppercase tracking-[0.22em] text-amber-200/95">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={`${item}-${idx}`} className="inline-flex items-center gap-4 px-4 whitespace-nowrap">
                <span>{item}</span>
                <span aria-hidden="true" className="text-amber-400">
                  ✦
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
