import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  RefreshCw,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import { AudienceSegment, ProductDTO, productService } from '@/services/productService';

const RECENT_SEARCHES_KEY = 'siya_vastra_recent_searches';
const MAX_RECENT_SEARCHES = 6;

const TRENDING_QUERIES = [
  'Banarasi Silk',
  'Bridal Sherwani',
  'Bandhgala',
  'Patola',
  'Nehru Bundi',
  'Kanjivaram',
  'Pashmina',
];

const QUICK_EDITS = [
  { label: 'Top Rated', sort: 'top_rated' },
  { label: "Men's Wedding Edit", audience: 'MEN', occasion: 'Wedding Guest' },
  { label: 'Bridal Trousseau', occasion: 'Bridal' },
  { label: 'Under ₹35,000', maxPrice: '35000' },
];

export type SearchAudienceScope = 'ALL' | AudienceSegment;

interface NavbarSearchProps {
  variant?: 'desktop' | 'mobile';
}

function loadRecentSearches(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, MAX_RECENT_SEARCHES)
      : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(term: string): string[] {
  const clean = term.trim();
  if (!clean) return loadRecentSearches();
  const next = [
    clean,
    ...loadRecentSearches().filter((q) => q.toLowerCase() !== clean.toLowerCase()),
  ].slice(0, MAX_RECENT_SEARCHES);
  try {
    window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues cleanly
  }
  return next;
}

function highlightQueryTokens(text: string, query: string): React.ReactNode {
  const tokens = query
    .trim()
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (tokens.length === 0) return text;
  const splitRegex = new RegExp(`(${tokens.join('|')})`, 'gi');
  const matchRegex = new RegExp(`^(?:${tokens.join('|')})$`, 'i');
  const parts = text.split(splitRegex);
  return parts.map((part, idx) =>
    matchRegex.test(part) ? (
      <mark key={idx} className="bg-rose-100 text-[#881337] font-bold rounded px-0.5">
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export const NavbarSearch: React.FC<NavbarSearchProps> = ({ variant = 'desktop' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const isStorefrontRoute =
    location.pathname === '/' || location.pathname === '/customerhome';

  const urlQuery = searchParams.get('q') || '';
  const urlAudience = (searchParams.get('audience') || 'ALL').toUpperCase();
  const normalizedUrlScope: SearchAudienceScope =
    urlAudience === 'WOMEN' || urlAudience === 'MEN' || urlAudience === 'UNISEX'
      ? urlAudience
      : 'ALL';

  const [searchText, setSearchText] = useState(urlQuery);
  const [scope, setScope] = useState<SearchAudienceScope>(normalizedUrlScope);
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => loadRecentSearches());
  const [suggestions, setSuggestions] = useState<ProductDTO[]>([]);
  const [isSearchingSuggestions, setIsSearchingSuggestions] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(-1);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSearchText(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    setScope(normalizedUrlScope);
  }, [normalizedUrlScope]);

  // Press "/" outside inputs to jump straight to Desktop Navbar Search
  useEffect(() => {
    if (variant !== 'desktop') return undefined;
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
      setIsOpen(true);
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [variant]);

  // Close popover on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  // Live debounce URL sync when already on storefront
  useEffect(() => {
    if (!isStorefrontRoute) return;
    const trimmed = searchText.trim();
    if (trimmed === urlQuery.trim()) return;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (trimmed) next.set('q', trimmed);
      else next.delete('q');
      setSearchParams(next, { replace: true });
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchText, isStorefrontRoute, urlQuery, searchParams, setSearchParams]);

  // Fetch instant autocomplete product previews when typing 2+ characters
  useEffect(() => {
    const trimmed = searchText.trim();
    if (!isOpen || trimmed.length < 2) {
      setSuggestions([]);
      setIsSearchingSuggestions(false);
      setHighlightedIdx(-1);
      return;
    }

    let active = true;
    setIsSearchingSuggestions(true);
    const timer = window.setTimeout(async () => {
      try {
        const results = await productService.getProducts({
          q: trimmed,
          audience: scope !== 'ALL' ? scope : undefined,
        });
        if (active) {
          setSuggestions(results.slice(0, 6));
          setHighlightedIdx(-1);
        }
      } catch {
        if (active) setSuggestions([]);
      } finally {
        if (active) setIsSearchingSuggestions(false);
      }
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [searchText, scope, isOpen]);

  const applyStorefrontSearch = (
    queryValue: string,
    targetScope: SearchAudienceScope = scope,
    extra?: { audience?: string; sort?: string; occasion?: string; maxPrice?: string }
  ) => {
    const trimmed = queryValue.trim();
    if (trimmed) {
      setRecentSearches(saveRecentSearch(trimmed));
    }
    setSearchText(queryValue);
    setIsOpen(false);

    const next = new URLSearchParams(isStorefrontRoute ? searchParams : undefined);
    if (trimmed) next.set('q', trimmed);
    else next.delete('q');

    if (targetScope !== 'ALL') next.set('audience', targetScope);
    else if (extra?.audience) next.set('audience', extra.audience);
    else next.delete('audience');

    if (extra?.sort) next.set('sort', extra.sort);
    if (extra?.occasion) next.set('occasion', extra.occasion);
    if (extra?.maxPrice) next.set('maxPrice', extra.maxPrice);

    const qs = next.toString();
    if (isStorefrontRoute) {
      setSearchParams(next, { replace: true });
      const el = document.getElementById('product-catalog');
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(qs ? `/customerhome?${qs}#product-catalog` : '/customerhome#product-catalog');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (highlightedIdx >= 0 && highlightedIdx < suggestions.length) {
      handleSelectSuggestion(suggestions[highlightedIdx]);
      return;
    }
    applyStorefrontSearch(searchText, scope);
  };

  const handleSelectSuggestion = (prod: ProductDTO) => {
    const term = searchText.trim() || prod.name;
    setRecentSearches(saveRecentSearch(term));
    setIsOpen(false);
    navigate(`/products/${prod.id}`);
  };

  const handleClearSearch = () => {
    setSearchText('');
    setSuggestions([]);
    setHighlightedIdx(-1);
    if (isStorefrontRoute) {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      setSearchParams(next, { replace: true });
    }
    inputRef.current?.focus();
  };

  const handleScopeChange = (nextScope: SearchAudienceScope) => {
    setScope(nextScope);
    if (isStorefrontRoute) {
      const next = new URLSearchParams(searchParams);
      if (nextScope !== 'ALL') next.set('audience', nextScope);
      else next.delete('audience');
      setSearchParams(next, { replace: true });
    }
  };

  const handleRemoveRecent = (term: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = recentSearches.filter((item) => item.toLowerCase() !== term.toLowerCase());
    setRecentSearches(updated);
    try {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage error
    }
  };

  const handleClearHistory = () => {
    setRecentSearches([]);
    try {
      window.localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // Ignore storage error
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }
    if (!isOpen || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1 >= suggestions.length ? 0 : prev + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    }
  };

  const isDesktop = variant === 'desktop';
  const trimmedQuery = searchText.trim();

  return (
    <div
      ref={containerRef}
      className={
        isDesktop
          ? 'hidden md:block flex-1 min-w-[240px] max-w-md xl:max-w-lg mx-1 relative'
          : 'relative w-full'
      }
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        aria-label={isDesktop ? 'Search Siya Vastra catalog' : 'Mobile catalog search'}
        className={`flex items-center bg-[#faf8f6] border transition-colors ${
          isOpen
            ? 'bg-white border-[#881337] ring-2 ring-rose-900/10'
            : 'border-rose-200/80 hover:border-rose-300'
        } ${isDesktop ? 'rounded-2xl pl-2 pr-1.5 py-1.5 shadow-2xs' : 'rounded-xl pl-2.5 pr-1.5 py-1'}`}
      >
        {/* Wardrobe Scope Dropdown (Desktop) */}
        {isDesktop && (
          <select
            value={scope}
            aria-label="Search wardrobe scope"
            onChange={(e) => handleScopeChange(e.target.value as SearchAudienceScope)}
            className="pl-2 pr-1.5 py-1 mr-2 border-r border-rose-200/80 bg-transparent text-xs font-bold text-[#881337] focus:outline-none cursor-pointer flex-shrink-0"
          >
            <option value="ALL">All</option>
            <option value="WOMEN">Women</option>
            <option value="MEN">Men</option>
          </select>
        )}

        <Search className="w-4 h-4 text-[#881337]/70 flex-shrink-0 mr-2 pointer-events-none" />

        <input
          ref={inputRef}
          type="text"
          role="searchbox"
          value={searchText}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setSearchText(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search Sarees, Sherwanis..."
          aria-label={isDesktop ? 'Search products' : 'Mobile search products'}
          aria-expanded={isOpen}
          aria-autocomplete="list"
          className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none py-1"
        />

        {isDesktop && !searchText && !isOpen && (
          <kbd
            title="Press / to search"
            className="hidden xl:inline-flex items-center justify-center px-1.5 py-0.5 mr-1.5 rounded border border-rose-200 bg-white text-[10px] font-bold text-slate-400 select-none"
          >
            /
          </kbd>
        )}

        {searchText && (
          <button
            type="button"
            onClick={handleClearSearch}
            aria-label={isDesktop ? 'Clear search' : 'Clear mobile search'}
            className="p-1 mr-1 text-slate-400 hover:text-slate-700 cursor-pointer flex-shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="submit"
          aria-label={isDesktop ? 'Submit search' : 'Go'}
          className={`bg-[#881337] hover:bg-[#9f1239] text-white font-bold transition-colors cursor-pointer flex-shrink-0 ${
            isDesktop
              ? 'px-3 py-1.5 rounded-xl text-[11px]'
              : 'px-2.5 py-1 rounded-lg text-[10px]'
          }`}
        >
          Go
        </button>
      </form>

      {/* Rich Search Command Popover */}
      {isOpen && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 mt-2 rounded-2xl bg-white border border-rose-200 shadow-2xl z-50 overflow-hidden"
        >
          {trimmedQuery.length >= 2 ? (
            <div>
              <div className="px-4 py-2.5 bg-rose-50/50 border-b border-rose-100 flex items-center justify-between text-[11px]">
                <span className="font-bold uppercase tracking-wider text-[#881337]">
                  Matching Creations {scope !== 'ALL' ? `· ${scope}` : ''}
                </span>
                {isSearchingSuggestions && (
                  <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    Searching...
                  </span>
                )}
              </div>

              {suggestions.length === 0 && !isSearchingSuggestions ? (
                <div className="p-5 text-center space-y-3">
                  <p className="text-xs text-slate-600">
                    No creations matched <strong className="text-slate-900">"{trimmedQuery}"</strong>
                    {scope !== 'ALL' ? ` under ${scope}` : ''}.
                  </p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {TRENDING_QUERIES.slice(0, 4).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => applyStorefrontSearch(q, 'ALL')}
                        className="px-2.5 py-1 rounded-full bg-rose-50 text-[#881337] border border-rose-200 text-[11px] font-semibold hover:bg-rose-100 cursor-pointer"
                      >
                        Try {q}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-rose-50 max-h-80 overflow-y-auto">
                    {suggestions.map((item, idx) => {
                      const active = idx === highlightedIdx;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            role="option"
                            aria-selected={active}
                            onMouseEnter={() => setHighlightedIdx(idx)}
                            onClick={() => handleSelectSuggestion(item)}
                            className={`w-full px-4 py-2.5 flex items-center gap-3 text-left transition-colors cursor-pointer ${
                              active ? 'bg-rose-50' : 'hover:bg-rose-50/60'
                            }`}
                          >
                            <img
                              src={item.imageUrls?.[0] || '/images/sarees/banarasi-emerald.jpg'}
                              alt={item.name}
                              className="w-10 h-12 rounded-lg object-cover border border-rose-100 flex-shrink-0 bg-slate-100"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-serif font-bold text-slate-900 line-clamp-1">
                                {highlightQueryTokens(item.name, trimmedQuery)}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[10px] text-slate-500">
                                <span>{item.categoryName}</span>
                                {item.audience && (
                                  <span className="px-1.5 py-0.2 rounded bg-rose-50 text-[#881337] font-semibold">
                                    {item.audience}
                                  </span>
                                )}
                                {(item.reviewCount ?? 0) > 0 && (
                                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-emerald-700 text-white font-bold">
                                    {Number(item.averageRating || 0).toFixed(1)}
                                    <Star className="w-2.5 h-2.5 fill-white text-white" />
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <span className="text-xs font-serif font-extrabold text-[#881337] block">
                                ₹{Number(item.price).toLocaleString('en-IN')}
                              </span>
                              <span
                                className={`text-[10px] font-semibold ${
                                  item.stock > 0 ? 'text-emerald-700' : 'text-red-600'
                                }`}
                              >
                                {item.stock > 0 ? 'In stock' : 'Sold out'}
                              </span>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <button
                    type="button"
                    onClick={() => applyStorefrontSearch(trimmedQuery, scope)}
                    className="w-full px-4 py-2.5 bg-rose-50/60 hover:bg-rose-100/70 border-t border-rose-100 text-xs font-bold text-[#881337] flex items-center justify-between cursor-pointer"
                  >
                    <span>See all results for "{trimmedQuery}"</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {recentSearches.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-[#881337]" />
                      Recent Searches
                    </span>
                    <button
                      type="button"
                      onClick={handleClearHistory}
                      className="text-[10px] font-bold text-[#881337] hover:underline cursor-pointer"
                    >
                      Clear History
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((term) => (
                      <div
                        key={term}
                        className="inline-flex items-center rounded-full bg-rose-50 border border-rose-200/80 text-xs text-slate-800 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => applyStorefrontSearch(term, scope)}
                          className="pl-3 pr-1.5 py-1 font-medium hover:text-[#881337] cursor-pointer"
                        >
                          {term}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove recent search ${term}`}
                          onClick={(e) => handleRemoveRecent(term, e)}
                          className="pr-2 pl-0.5 py-1 text-slate-400 hover:text-red-700 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <TrendingUp className="w-3 h-3 text-[#881337]" />
                  Trending Searches
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TRENDING_QUERIES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => applyStorefrontSearch(term, scope)}
                      className="px-3 py-1 rounded-full bg-[#faf8f6] hover:bg-rose-50 border border-rose-200/70 text-xs font-medium text-slate-700 hover:text-[#881337] transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-rose-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  Quick Couture Jumps
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_EDITS.map((edit) => (
                    <button
                      key={edit.label}
                      type="button"
                      onClick={() =>
                        applyStorefrontSearch('', (edit.audience as SearchAudienceScope) || 'ALL', {
                          sort: edit.sort,
                          occasion: edit.occasion,
                          maxPrice: edit.maxPrice,
                        })
                      }
                      className="px-3 py-1 rounded-full bg-white hover:bg-[#881337] hover:text-white border border-rose-200 text-[11px] font-bold text-[#881337] transition-colors cursor-pointer"
                    >
                      {edit.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
