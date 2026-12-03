import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  Sparkles,
  Tag,
} from 'lucide-react';

export interface HeroSlideAction {
  type: 'DEAL' | 'FESTIVAL' | 'NEW_COLLECTION';
}

interface HeroSlide {
  id: HeroSlideAction['type'];
  badge: string;
  tagPill: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  imageAlt: string;
  accentClass: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'DEAL',
    badge: 'Deal of the Day',
    tagPill: 'Code: SILK10 · Extra 10% Off',
    eyebrow: 'Daily Spotlight · Masterpiece No. 402',
    title: 'Royal Emerald Banarasi Katan Silk',
    subtitle: 'Woven across 24 days on hand-operated pit looms with antique gold kadwa zari.',
    ctaLabel: 'Shop Today’s Deal',
    imageUrl: '/images/sarees/banarasi-emerald.jpg',
    imageAlt: 'Royal Emerald Banarasi Katan Silk Saree Deal of the Day',
    accentClass: 'from-rose-900 via-[#881337] to-amber-700',
  },
  {
    id: 'FESTIVAL',
    badge: 'Festival Sale',
    tagPill: 'Up to 15% Off · Code FESTIVE15',
    eyebrow: 'Festive & Diwali Couture Edit',
    title: 'Handwoven Silk Drapes, Bundis & Kani Shawls',
    subtitle: 'Luminous Patola, Paithani & Kashmiri Pashmina heirlooms curated for grand celebrations.',
    ctaLabel: 'Explore Festival Sale',
    imageUrl: '/images/sarees/paithani-peacock.jpg',
    imageAlt: 'Siya Vastra Festival Sale Silk Couture',
    accentClass: 'from-amber-700 via-rose-800 to-[#881337]',
  },
  {
    id: 'NEW_COLLECTION',
    badge: 'New Collection',
    tagPill: '2026 Men & Women Drop',
    eyebrow: 'Royal Atelier Premiere · Women & Men',
    title: 'Zardozi Sherwanis & Rosewood Bridal Silks',
    subtitle: 'Introducing tailored Maharaja ivory sherwanis, velvet bandhgalas & korvai lehengas.',
    ctaLabel: 'Explore New Collection',
    imageUrl: '/images/couture/mens-sherwani-ivory.jpg',
    imageAlt: 'Siya Vastra New Collection Men Ivory Silk Zardozi Sherwani',
    accentClass: 'from-[#500724] via-[#881337] to-rose-700',
  },
];

interface HeroShowcaseCarouselProps {
  autoAdvanceMs?: number;
  onSelectSlideAction: (action: HeroSlideAction['type']) => void;
}

export const HeroShowcaseCarousel: React.FC<HeroShowcaseCarouselProps> = ({
  autoAdvanceMs = 2800,
  onSelectSlideAction,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, autoAdvanceMs);
    return () => clearInterval(timer);
  }, [isPaused, autoAdvanceMs, activeIdx]);

  const activeSlide = HERO_SLIDES[activeIdx];

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev + 1) % HERO_SLIDES.length);
  };

  const renderBadgeIcon = (type: HeroSlideAction['type']) => {
    if (type === 'DEAL') return <Tag className="w-3 h-3 text-amber-200" />;
    if (type === 'FESTIVAL') return <Flame className="w-3 h-3 text-amber-200" />;
    return <Crown className="w-3 h-3 text-amber-200" />;
  };

  return (
    <section
      role="region"
      className="relative rounded-3xl overflow-hidden glass-surface-elevated p-3 shadow-2xl border border-rose-200/50 bg-white/40"
      aria-roledescription="carousel"
      aria-label="Featured promotions: Deal of the Day, Festival Sale, and New Collection"
    >
      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-rose-950">
        {/* Stacked Smooth Crossfade Slides */}
        {HERO_SLIDES.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.imageUrl}
            alt={slide.imageAlt}
            className={`absolute inset-0 w-full h-full object-cover object-top transition-all duration-700 ${
              idx === activeIdx
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-105 pointer-events-none'
            }`}
          />
        ))}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-black/15 to-black/25 pointer-events-none" />

        {/* Top Bar: Active Promo Badge + Slide Controls */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r ${activeSlide.accentClass} text-white text-[10px] font-extrabold tracking-wider uppercase shadow-md`}
          >
            {renderBadgeIcon(activeSlide.id)}
            <span>{activeSlide.badge}</span>
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[#881337] text-[10px] font-bold shadow-sm">
            <Sparkles className="w-3 h-3 text-amber-600" />
            <span>{activeSlide.tagPill}</span>
          </span>
        </div>

        {/* Left / Right Manual Navigation Buttons */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous showcase slide"
          className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-800 hover:text-[#881337] flex items-center justify-center shadow-md backdrop-blur-sm transition-all cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={handleNext}
          aria-label="Next showcase slide"
          className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/80 hover:bg-white text-slate-800 hover:text-[#881337] flex items-center justify-center shadow-md backdrop-blur-sm transition-all cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Bottom Glass Overlay Content Card + Slide Switcher Pills */}
        <div
          className="absolute bottom-3.5 left-3.5 right-3.5 z-10 space-y-2.5"
          aria-label="Showcase slide controls"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="p-4 rounded-2xl glass-surface border border-white/50 text-slate-900 space-y-2 bg-white/88 backdrop-blur-md shadow-lg">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#881337] tracking-wider uppercase text-[10px]">
                {activeSlide.eyebrow}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {activeIdx + 1} / {HERO_SLIDES.length}
              </span>
            </div>

            <h4 className="font-serif font-bold text-base sm:text-lg text-slate-900 leading-snug">
              {activeSlide.title}
            </h4>

            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
              {activeSlide.subtitle}
            </p>

            <button
              type="button"
              onClick={() => onSelectSlideAction(activeSlide.id)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#881337] hover:text-rose-950 hover:underline pt-0.5 cursor-pointer"
            >
              <span>{activeSlide.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Clickable 3-Mode Pill Indicators */}
          <div className="flex items-center justify-center gap-1.5 bg-slate-950/55 backdrop-blur-md rounded-full p-1">
            {HERO_SLIDES.map((slide, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Show ${slide.badge} slide`}
                  aria-pressed={active}
                  className={`relative overflow-hidden flex-1 py-1.5 px-2 rounded-full text-[10px] font-bold transition-all cursor-pointer truncate ${
                    active
                      ? 'bg-white text-[#881337] shadow-sm'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  <span className="relative z-10">{slide.badge}</span>
                  {active && !isPaused && (
                    <span
                      key={`progress-${activeIdx}`}
                      style={{
                        animation: `heroSlideProgress ${autoAdvanceMs}ms linear forwards`,
                      }}
                      className="absolute bottom-0 left-0 h-[2px] bg-[#881337]/70 rounded-full"
                    />
                  )}
                </button>
              );
            })}
          </div>
          <style>{`
            @keyframes heroSlideProgress {
              from { width: 0%; }
              to { width: 100%; }
            }
          `}</style>
        </div>
      </div>
    </section>
  );
};
