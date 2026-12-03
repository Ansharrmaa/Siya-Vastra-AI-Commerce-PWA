import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, History, Sparkles } from 'lucide-react';
import {
  clearRecentlyViewed,
  getRecentlyViewed,
  RecentlyViewedItem,
  syncRecentlyViewedCatalog,
} from '@/services/recentlyViewedService';
import { ProductDTO } from '@/services/productService';

interface RecentlyViewedRailProps {
  excludeProductId?: number;
  liveCatalog?: ProductDTO[];
  title?: string;
}

export const RecentlyViewedRail: React.FC<RecentlyViewedRailProps> = ({
  excludeProductId,
  liveCatalog,
  title = 'Recently Viewed Couture',
}) => {
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);

  useEffect(() => {
    if (liveCatalog && liveCatalog.length > 0) {
      syncRecentlyViewedCatalog(liveCatalog);
    }
    setItems(getRecentlyViewed(excludeProductId));
  }, [excludeProductId, liveCatalog]);

  if (items.length === 0) return null;

  const handleClear = () => {
    clearRecentlyViewed();
    setItems([]);
  };

  return (
    <section
      aria-label="Recently Viewed Couture"
      className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#881337] mb-1">
            <History className="w-3.5 h-3.5" />
            <span>Your Curated Trail</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-slate-900">{title}</h2>
        </div>

        <button
          type="button"
          onClick={handleClear}
          className="text-xs font-semibold text-slate-500 hover:text-[#881337] transition-colors self-start sm:self-auto cursor-pointer"
        >
          Clear history
        </button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory">
        {items.map((item) => (
          <Link
            key={item.id}
            to={`/products/${item.id}`}
            className="min-w-[205px] max-w-[205px] sm:min-w-[225px] sm:max-w-[225px] snap-start bg-white rounded-3xl p-3 border border-rose-100 shadow-sm hover:shadow-lg transition-all duration-300 group flex-shrink-0 flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-slate-100 mb-3 relative">
                <img
                  src={item.imageUrls?.[0] || '/images/sarees/banarasi-emerald.jpg'}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="px-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 inline-flex items-center gap-1">
                    <Sparkles className="w-2.5 h-2.5" />
                    {item.categoryName}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      item.stock > 0
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-rose-900 text-amber-100'
                    }`}
                  >
                    {item.stock > 0 ? 'In Stock' : 'Sold Out · Notify Me'}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-slate-900 text-sm line-clamp-2 leading-snug group-hover:text-[#881337] transition-colors">
                  {item.name}
                </h3>
              </div>
            </div>

            <div className="px-1 pt-2.5 flex items-center justify-between border-t border-rose-50 mt-2">
              <span className="font-serif font-bold text-sm text-[#881337]">
                ₹{Number(item.price).toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 group-hover:text-[#881337] inline-flex items-center gap-1">
                <span>View</span>
                <ArrowRight className="w-3 h-3" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};
