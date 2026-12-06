import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Flame, Sparkles, Star, Tag } from 'lucide-react';
import { ProductDTO } from '@/services/productService';

export interface FestiveFilterAction {
  audience?: 'ALL' | 'WOMEN' | 'MEN' | 'UNISEX';
  occasion?: string;
  priceBand?: 'all' | 'under15k' | '15to35k' | 'above35k' | 'haute55k';
  query?: string;
  sort?: 'default' | 'newest' | 'top_rated' | 'price_asc' | 'price_desc';
}

interface RoyalFestiveDealsSectionProps {
  products: ProductDTO[];
  onApplyFilter: (action: FestiveFilterAction) => void;
}

const STORY_CIRCLES: Array<{
  id: string;
  label: string;
  sub: string;
  image: string;
  action?: FestiveFilterAction;
  to?: string;
}> = [
  {
    id: 'heritage',
    label: 'Heritage',
    sub: 'Weaves of India',
    image: '/images/heritage/rj-bandhani-ghagra.jpg',
    to: '/heritage',
  },
  {
    id: 'under15k',
    label: 'Under ₹15k',
    sub: 'Smart Picks',
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=400&q=80',
    action: { priceBand: 'under15k', audience: 'ALL', occasion: 'All' },
  },
  {
    id: 'bridal',
    label: 'Bridal Edit',
    sub: 'Wedding Wear',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=400&q=80',
    action: { audience: 'WOMEN', occasion: 'Bridal', priceBand: 'all' },
  },
  {
    id: 'groom',
    label: 'Groom & Men',
    sub: 'Sherwanis',
    image: '/images/couture/mens-shehenshah-obsidian-sherwani.jpg',
    action: { audience: 'MEN', occasion: 'All', priceBand: 'all' },
  },
  {
    id: 'festive',
    label: 'Festive',
    sub: 'Diwali & Party',
    image: '/images/sarees/banarasi-emerald.jpg',
    action: { audience: 'ALL', occasion: 'Festive & Diwali', priceBand: 'all' },
  },
  {
    id: 'puja',
    label: 'Puja Silks',
    sub: 'Temple Weaves',
    image: '/images/couture/mens-temple-kurta-dhoti.jpg',
    action: { audience: 'ALL', occasion: 'Puja & Temple', priceBand: 'all' },
  },
  {
    id: 'top-rated',
    label: 'Top Rated',
    sub: '4.8★ & Above',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=400&q=80',
    action: { audience: 'ALL', occasion: 'All', sort: 'top_rated' },
  },
];

const FESTIVE_DEAL_CARDS: Array<{
  id: string;
  headline: string;
  subline: string;
  footerBrand: string;
  image: string;
  action?: FestiveFilterAction;
  to?: string;
}> = [
  {
    id: 'silk10',
    headline: 'EXTRA 10% OFF',
    subline: 'Pure Silk Sarees · Code SILK10',
    footerBrand: 'HERITAGE SAREES',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=600&q=80',
    action: { audience: 'WOMEN', query: 'Silk Saree' },
  },
  {
    id: 'sherwani',
    headline: '₹15k – ₹35k',
    subline: 'Royal Groom Sherwanis',
    footerBrand: 'MEN’S ATELIER',
    image: '/images/couture/mens-nizam-emerald-achkan.jpg',
    action: { audience: 'MEN', priceBand: '15to35k' },
  },
  {
    id: 'bridal-edit',
    headline: 'BRIDAL SHOWCASE',
    subline: 'Heirloom Zari Lehengas',
    footerBrand: 'BRIDAL COUTURE',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
    action: { audience: 'WOMEN', occasion: 'Bridal' },
  },
  {
    id: 'prive1500',
    headline: 'FLAT ₹1,500 OFF',
    subline: 'Orders ₹10,000+ · PRIVE1500',
    footerBrand: 'PRIVÉ FESTIVE',
    image: '/images/sarees/banarasi-emerald.jpg',
    action: { audience: 'ALL', occasion: 'Festive & Diwali' },
  },
  {
    id: 'dupattas',
    headline: 'UNDER ₹15,000',
    subline: 'Bandhani & Silk Dupattas',
    footerBrand: 'ARTISAN STOLES',
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=600&q=80',
    action: { priceBand: 'under15k', audience: 'ALL' },
  },
  {
    id: 'heritage-atlas',
    headline: 'WEAVES OF INDIA',
    subline: 'Heritage Atlas · 18 States',
    footerBrand: 'HERITAGE ATLAS',
    image: '/images/heritage/gj-gharchola-odhni.jpg',
    to: '/heritage',
  },
];

export const RoyalFestiveDealsSection: React.FC<RoyalFestiveDealsSectionProps> = ({
  products,
  onApplyFilter,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(14 * 3600 + 22 * 60 + 45);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 14 * 3600 + 22 * 60 + 45));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const trendingProducts = [...products]
    .filter((p) => p.stock > 0)
    .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0) || b.id - a.id)
    .slice(0, 6);

  return (
    <section className="px-4 sm:px-6 lg:px-8 pt-6 pb-2">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* 1. 1-Tap Budget & Occasion Story Circles */}
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-2 no-scrollbar justify-start lg:justify-center">
          {STORY_CIRCLES.map((item) => {
            const inner = (
              <>
                <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full p-0.5 bg-gradient-to-tr from-[#881337] via-amber-400 to-[#500724] shadow-sm group-hover:scale-105 transition-transform">
                  <div className="w-full h-full rounded-full overflow-hidden border-2 border-[#faf8f6] bg-rose-50">
                    <img
                      src={item.image}
                      alt={item.label}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-900 group-hover:text-[#881337]">
                  {item.label}
                </span>
                <span className="text-[10px] text-slate-500 -mt-1">{item.sub}</span>
              </>
            );
            if (item.to) {
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className="group flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer"
                >
                  {inner}
                </Link>
              );
            }
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => item.action && onApplyFilter(item.action)}
                className="group flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer"
              >
                {inner}
              </button>
            );
          })}
        </div>

        {/* 2. Royal Festive Deals Spotlight Strip + Wedding Season Countdown */}
        <div className="rounded-3xl bg-gradient-to-br from-[#3f051c] via-[#6b0f2c] to-[#4c0822] p-4 sm:p-6 shadow-xl border border-amber-300/30 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2.5">
              <div className="px-3 py-1 rounded-full bg-amber-300/15 border border-amber-300/40 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-200">
                  Royal Festive Deals
                </span>
              </div>
              <span className="text-xs text-rose-100/90 hidden sm:inline">
                Extra savings with <strong className="text-amber-200">SILK10</strong> &amp;{' '}
                <strong className="text-amber-200">PRIVE1500</strong>
              </span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/25 border border-amber-200/25 text-xs text-amber-100 self-start md:self-auto">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>Festive Offer Ends In</span>
              <span className="font-mono font-bold text-amber-300">
                {hours}h : {mins}m : {secs}s
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {FESTIVE_DEAL_CARDS.map((card) => {
              const cardContent = (
                <>
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-rose-950">
                    <img
                      src={card.image}
                      alt={card.footerBrand}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                      <div className="text-xs sm:text-sm font-extrabold tracking-tight text-amber-200">
                        {card.headline}
                      </div>
                      <div className="text-[11px] font-medium text-white/95 line-clamp-1">
                        {card.subline}
                      </div>
                    </div>
                  </div>
                  <div className="px-2.5 py-2 bg-white text-center border-t border-rose-100">
                    <span className="text-[10px] sm:text-[11px] font-extrabold tracking-wider text-[#881337] uppercase">
                      {card.footerBrand}
                    </span>
                  </div>
                </>
              );
              if (card.to) {
                return (
                  <Link
                    key={card.id}
                    to={card.to}
                    className="group relative rounded-2xl overflow-hidden bg-white border border-amber-200/35 shadow-md hover:-translate-y-1 transition-all text-left cursor-pointer flex flex-col"
                  >
                    {cardContent}
                  </Link>
                );
              }
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => card.action && onApplyFilter(card.action)}
                  className="group relative rounded-2xl overflow-hidden bg-white border border-amber-200/35 shadow-md hover:-translate-y-1 transition-all text-left cursor-pointer flex flex-col"
                >
                  {cardContent}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Trending & Most Loved Carousel */}
        {trendingProducts.length >= 3 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#881337]" />
                <h3 className="text-lg font-serif font-bold text-slate-900">
                  Trending &amp; Most Loved Weaves
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onApplyFilter({ sort: 'top_rated', audience: 'ALL' })}
                className="text-xs font-bold text-[#881337] hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <Tag className="w-3.5 h-3.5" />
                <span>View Top Rated</span>
              </button>
            </div>

            <div className="flex gap-3.5 overflow-x-auto pb-2 no-scrollbar">
              {trendingProducts.map((prod) => (
                <Link
                  key={`trend-${prod.id}`}
                  to={`/products/${prod.id}`}
                  className="w-48 sm:w-52 flex-shrink-0 rounded-2xl bg-white border border-rose-200/70 hover:border-[#881337]/60 shadow-xs hover:shadow-md transition-all overflow-hidden group"
                >
                  <div className="relative h-44 bg-rose-50 overflow-hidden">
                    <img
                      src={prod.imageUrls?.[0] || '/images/sarees/banarasi-emerald.jpg'}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                    {prod.stock <= 5 && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#881337] text-white text-[10px] font-bold">
                        Only {prod.stock} left
                      </span>
                    )}
                    {typeof prod.averageRating === 'number' && prod.averageRating > 0 && (
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-white/95 text-slate-900 text-[10px] font-bold inline-flex items-center gap-0.5 shadow-xs">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        {prod.averageRating.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <div className="p-2.5">
                    <div className="text-xs font-bold text-slate-900 line-clamp-1 group-hover:text-[#881337]">
                      {prod.name}
                    </div>
                    <div className="text-xs font-serif font-extrabold text-[#881337] mt-1">
                      ₹{Number(prod.price).toLocaleString('en-IN')}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
