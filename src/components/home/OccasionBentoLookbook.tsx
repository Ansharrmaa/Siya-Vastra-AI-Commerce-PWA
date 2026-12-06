import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export interface BentoOccasionFilter {
  audience?: 'ALL' | 'WOMEN' | 'MEN';
  occasion?: string;
}

interface OccasionBentoLookbookProps {
  onSelectLook: (filter: BentoOccasionFilter) => void;
}

const BENTO_CARDS: Array<{
  title: string;
  subtitle: string;
  tag: string;
  image: string;
  filter: BentoOccasionFilter;
  span: string;
}> = [
  {
    title: 'Bridal Trousseau',
    subtitle: 'Hand-sewn zardozi & heirloom weaves',
    tag: 'Royal Bride',
    image: '/images/couture/womens-jodhpuri-pastel-lehenga.jpg',
    filter: { audience: 'WOMEN', occasion: 'Bridal' },
    span: 'lg:col-span-2 lg:row-span-2',
  },
  {
    title: 'Groom Baraat',
    subtitle: 'Ivory raw silk sherwanis & safas',
    tag: 'Royal Groom',
    image: '/images/couture/mens-sherwani-ivory.jpg',
    filter: { audience: 'MEN', occasion: 'Bridal' },
    span: '',
  },
  {
    title: 'Festive Diwali',
    subtitle: 'Luminous Banarasi & Chanderi drapes',
    tag: 'Evening Glow',
    image: '/images/sarees/banarasi-plum-organza.jpg',
    filter: { audience: 'WOMEN', occasion: 'Festive & Diwali' },
    span: '',
  },
  {
    title: 'Reception Drapes',
    subtitle: 'Sculpted satin gowns & bandhgalas',
    tag: 'Black-Tie Heritage',
    image: '/images/couture/womens-emerald-satin-gown.jpg',
    filter: { audience: 'ALL', occasion: 'Wedding Guest' },
    span: 'lg:col-span-2',
  },
];

export const OccasionBentoLookbook: React.FC<OccasionBentoLookbookProps> = ({ onSelectLook }) => {
  return (
    <section
      aria-label="Shop by Occasion Editorial Lookbook"
      className="quiet-luxury-sandstone border-y gold-hairline py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-[#881337]">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Editorial Lookbook
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              Shop by <em className="italic font-serif text-[#881337]">Occasion</em>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 max-w-md">
            Curated silhouettes crafted for every ceremony — from intimate pujas to grand palace receptions.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 auto-rows-[210px] gap-4">
          {BENTO_CARDS.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => onSelectLook(card.filter)}
              className={`group relative overflow-hidden rounded-3xl border gold-hairline text-left shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer ${card.span}`}
            >
              <img
                src={card.image}
                alt={card.title}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(24,4,10,0.08) 20%, rgba(24,4,10,0.78) 100%)',
                }}
              />
              <div className="absolute inset-x-3 bottom-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 px-4 py-3 text-white flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-amber-200 block">
                    {card.tag}
                  </span>
                  <h3 className="text-base sm:text-lg font-serif font-bold leading-tight">
                    {card.title}
                  </h3>
                  <p className="text-[11px] text-rose-100/85 line-clamp-1">{card.subtitle}</p>
                </div>
                <span className="w-8 h-8 rounded-full bg-white/90 text-[#881337] flex items-center justify-center shrink-0 group-hover:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
