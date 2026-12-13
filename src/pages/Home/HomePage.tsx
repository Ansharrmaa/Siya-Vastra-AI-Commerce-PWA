import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  Scissors,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { HeroShowcaseCarousel, HeroSlideAction } from '@/components/common/HeroShowcaseCarousel';
import { RoyalFestiveDealsSection, FestiveFilterAction } from '@/components/home/RoyalFestiveDealsSection';
import { SaleLivePoster } from '@/components/home/SaleLivePoster';
import { OccasionBentoLookbook } from '@/components/home/OccasionBentoLookbook';
import { StateHeritageStrip } from '@/components/home/StateHeritageStrip';
import { SideDealsDrawer } from '@/components/common/SideDealsDrawer';
import { RecentlyViewedRail } from '@/components/common/RecentlyViewedRail';
import { useAuth } from '@/context/AuthContext';
import { productService, ProductDTO } from '@/services/productService';

const FALLBACK_PRODUCTS: ProductDTO[] = [
  {
    id: 1,
    name: 'Varanasi Pure Katan Silk Saree in Crimson & Antique Zari',
    description: 'Handwoven on traditional pit looms by master artisans of Varanasi.',
    price: 18499.0,
    stock: 12,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    imageUrls: [
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 2,
    name: 'Gulbahar Hand-Embroidered Raw Silk Bridal Lehenga Set',
    description: 'Exquisite bridal lehenga set featuring hand-sewn zardozi and marodi work.',
    price: 44999.0,
    stock: 5,
    categoryName: 'Bridal Couture',
    categoryId: 2,
    imageUrls: [
      'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 3,
    name: 'Chanderi Tissue Anarkali Suit with Resham Threadwork',
    description: 'Elegant Chanderi tissue anarkali with resham threadwork.',
    price: 9499.0,
    stock: 25,
    categoryName: 'Kurta & Sets',
    categoryId: 3,
    imageUrls: [
      'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 4,
    name: 'Champagne Georgette Drape Saree with Pearl Scalloped Border',
    description: 'Modern drape saree in champagne georgette with hand-stitched pearl border.',
    price: 14899.0,
    stock: 15,
    categoryName: 'Contemporary Drapes',
    categoryId: 4,
    imageUrls: [
      'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=80',
    ],
  },
  {
    id: 5,
    name: 'Royal Emerald Banarasi Katan Silk Saree',
    description: 'Pure mulberry Katan silk in jewel emerald handwoven in Varanasi with antique gold kadwa zari floral jaal.',
    price: 34999.0,
    stock: 15,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    imageUrls: ['/images/sarees/banarasi-emerald.jpg'],
  },
  {
    id: 6,
    name: 'Patan Patola Crimson Navratna Double Ikat Saree',
    description: 'Rare museum-grade double-ikat Patola saree from Gujarat in ruby crimson and saffron gold geometric motifs.',
    price: 58999.0,
    stock: 10,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    imageUrls: ['/images/sarees/patola-ruby.jpg'],
  },
];

const HERO_SPOTLIGHTS = [
  { label: 'Varanasi Katan Silks · Handwoven Zari', to: '/collections?q=Banarasi' },
  { label: 'Jodhpuri Bridal Zardozi · Royal Lehengas', to: '/collections?occasion=Bridal' },
  { label: 'Patan Double-Ikat Patola · Heritage Sarees', to: '/heritage?state=gujarat' },
  { label: 'Mysore Crepe & Kasavu · South Couture', to: '/heritage?state=karnataka' },
];

export const HomePage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = isAuthenticated && user?.role === 'ADMIN';
  const navigate = useNavigate();

  const [products, setProducts] = useState<ProductDTO[]>(FALLBACK_PRODUCTS);
  const [emailInput, setEmailInput] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [heroSpotIdx, setHeroSpotIdx] = useState(0);
  const [heroStatsProgress, setHeroStatsProgress] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroSpotIdx((prev) => (prev + 1) % HERO_SPOTLIGHTS.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const duration = 900;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setHeroStatsProgress(eased);
      if (t < 1) rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    let isMounted = true;
    productService
      .getProducts({})
      .then((prods) => {
        if (isMounted && prods && prods.length > 0) {
          setProducts(prods);
        }
      })
      .catch((err) => {
        console.warn('Could not fetch live products, using offline preview:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const navigateToCollections = useCallback(
    (opts: {
      audience?: 'ALL' | 'WOMEN' | 'MEN' | 'UNISEX';
      occasion?: string;
      priceBand?: string;
      sort?: string;
      q?: string;
    }) => {
      const next = new URLSearchParams();
      if (opts.audience && opts.audience !== 'ALL') next.set('audience', opts.audience);
      if (opts.occasion && opts.occasion !== 'All') next.set('occasion', opts.occasion);
      if (opts.priceBand && opts.priceBand !== 'all') next.set('priceBand', opts.priceBand);
      if (opts.sort && opts.sort !== 'default') next.set('sort', opts.sort);
      if (opts.q) next.set('q', opts.q);
      const qs = next.toString();
      navigate(qs ? `/collections?${qs}` : '/collections');
    },
    [navigate]
  );

  const handleHeroSlideAction = (type: HeroSlideAction['type']) => {
    if (type === 'DEAL') {
      navigateToCollections({ q: 'Banarasi' });
    } else if (type === 'FESTIVAL') {
      navigateToCollections({ occasion: 'Festive & Diwali' });
    } else {
      navigateToCollections({ sort: 'newest' });
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setNewsletterSubscribed(true);
      setEmailInput('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-maroon-800 selection:text-white bg-[#faf8f6]">
      <AppHeader />

      <main className="flex-1">
        {/* ================= HERO SECTION ================= */}
        <section className="relative overflow-hidden pt-8 pb-16 lg:pt-12 lg:pb-24 px-4 sm:px-6 lg:px-8">
          <div className="absolute top-1/4 left-10 w-96 h-96 bg-rose-200/35 rounded-full blur-3xl -z-10 pointer-events-none" />
          <div className="absolute top-1/3 right-10 w-96 h-96 bg-pink-100/30 rounded-full blur-3xl -z-10 pointer-events-none" />

          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill border border-rose-200 text-maroon-900 text-xs font-semibold shadow-sm bg-white/75 backdrop-blur-md">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#881337] opacity-60" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#881337]" />
                    </span>
                    <Sparkles className="w-3.5 h-3.5 text-maroon-700" />
                    <span>The 2026 Royal Heritage Collection</span>
                  </div>

                  <Link
                    to={HERO_SPOTLIGHTS[heroSpotIdx].to}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50/90 hover:bg-amber-100/90 border border-amber-300/60 text-[#881337] text-[11px] font-bold shadow-2xs transition-all duration-300"
                  >
                    <span className="text-amber-600">✦</span>
                    <span key={heroSpotIdx} className="animate-in fade-in slide-in-from-bottom-1 duration-300">
                      {HERO_SPOTLIGHTS[heroSpotIdx].label}
                    </span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-slate-900 leading-[1.15] tracking-tight">
                  Timeless Elegance,{' '}
                  <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#500724] via-[#b45309] to-[#881337] animate-hero-shimmer">
                    Handcrafted
                  </span>{' '}
                  for Royalty.
                </h1>

                <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-2xl font-light">
                  Shop pure silk sarees, bridal lehengas, and men’s wedding sherwanis—handcrafted by Indian artisans with free shipping &amp; easy 7-day returns.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link
                    to="/collections"
                    className="group relative overflow-hidden btn-maroon-solid inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-semibold text-sm shadow-lg shadow-rose-950/25 hover:shadow-rose-950/35 hover:scale-[1.02] active:scale-[0.99] transition-all"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-gold-sweep"
                    />
                    <span>Browse Collection</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  {!isAuthenticated ? (
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/85 backdrop-blur-sm hover:bg-rose-50 text-rose-950 font-semibold text-sm transition-all shadow-sm border border-rose-200/80 hover:-translate-y-0.5"
                    >
                      <span>Join The Privé Club</span>
                    </Link>
                  ) : isAdmin ? (
                    <Link
                      to="/admin/dashboard"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/85 backdrop-blur-sm hover:bg-rose-50 text-rose-950 font-semibold text-sm transition-all shadow-sm border border-rose-200/80 hover:-translate-y-0.5"
                    >
                      <span>Open Admin Console</span>
                    </Link>
                  ) : (
                    <Link
                      to="/orders"
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white/85 backdrop-blur-sm hover:bg-rose-50 text-rose-950 font-semibold text-sm transition-all shadow-sm border border-rose-200/80 hover:-translate-y-0.5"
                    >
                      <span>My Orders</span>
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-4 pt-6 border-t border-rose-900/10 max-w-xl">
                  <div className="transition-transform duration-300 hover:-translate-y-0.5">
                    <div className="text-2xl font-bold font-serif text-maroon-900">
                      {Math.round(100 * heroStatsProgress)}%
                    </div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">Pure Silk Certified</div>
                  </div>
                  <div className="transition-transform duration-300 hover:-translate-y-0.5">
                    <div className="text-2xl font-bold font-serif text-maroon-900">
                      {Math.round(1200 * heroStatsProgress).toLocaleString('en-IN')}+
                    </div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">Artisan Families</div>
                  </div>
                  <div className="transition-transform duration-300 hover:-translate-y-0.5">
                    <div className="text-2xl font-bold font-serif text-maroon-900">
                      {(4.9 * heroStatsProgress).toFixed(1)} ★
                    </div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">25,000+ Patrons</div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 relative">
                <HeroShowcaseCarousel onSelectSlideAction={handleHeroSlideAction} />
              </div>
            </div>
          </div>
        </section>

        {/* ================= ROYAL SALE IS LIVE POSTER ================= */}
        <SaleLivePoster
          onShopNow={(audience = 'ALL') =>
            navigateToCollections({ audience })
          }
        />

        {/* ================= ROYAL FESTIVE DEALS, STORY CIRCLES & TRENDING ================= */}
        <RoyalFestiveDealsSection
          products={products}
          onApplyFilter={(action: FestiveFilterAction) =>
            navigateToCollections({
              audience: action.audience,
              occasion: action.occasion,
              priceBand: action.priceBand,
              sort: action.sort,
              q: action.query,
            })
          }
        />

        <SideDealsDrawer
          onShopOffers={() => navigateToCollections({ occasion: 'Festive & Diwali' })}
        />

        {/* ================= EDITORIAL SHOP BY OCCASION BENTO LOOKBOOK ================= */}
        <OccasionBentoLookbook
          onSelectLook={(filter) =>
            navigateToCollections({
              audience: filter.audience,
              occasion: filter.occasion,
            })
          }
        />

        {/* ================= WEAVES OF INDIA — SHOP BY STATE ================= */}
        <StateHeritageStrip products={products} />

        {/* ================= ATELIER COLLECTIONS GATEWAY BANNER ================= */}
        <section className="quiet-luxury-ivory py-10 px-4 sm:px-6 lg:px-8 border-b gold-hairline">
          <div className="max-w-7xl mx-auto rounded-3xl bg-gradient-to-r from-[#3f051c] via-[#6b0f2c] to-[#4c0822] p-6 sm:p-10 text-white shadow-xl border border-amber-300/30 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-amber-200">
                <TrendingUp className="w-3.5 h-3.5" />
                Women &amp; Men Atelier Collections
              </span>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold">
                Royal Couture for Women &amp; Men
              </h2>
              <p className="text-xs sm:text-sm text-rose-100/90">
                Browse our complete curated catalog with live filters for wardrobe, occasion, category, and price range.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Link
                  to="/collections?audience=WOMEN"
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold transition-colors"
                >
                  Women’s Couture
                </Link>
                <Link
                  to="/collections?audience=MEN"
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold transition-colors"
                >
                  Men’s Sherwanis
                </Link>
                <Link
                  to="/collections?occasion=Bridal"
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold transition-colors"
                >
                  Bridal Trousseau
                </Link>
                <Link
                  to="/collections?priceBand=under15k"
                  className="px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold transition-colors"
                >
                  Under ₹15,000
                </Link>
              </div>
            </div>

            <Link
              to="/collections"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-300 hover:bg-amber-200 text-[#3f051c] font-bold text-sm shadow-lg transition-all shrink-0"
            >
              <span>Browse Full Collection</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* ================= RECENTLY VIEWED COUTURE ================= */}
        <RecentlyViewedRail liveCatalog={products} />

        {/* ================= BRAND PROMISES ================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 bg-rose-50/40 border-y border-rose-900/5">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-maroon-900 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Scissors className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-slate-900 text-base">
                    Bespoke Tailoring
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Complimentary custom blouse &amp; fall-pico tailoring with every saree purchase.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-maroon-900 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-slate-900 text-base">
                    Pure Silk Guarantee
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Silk Mark certified fabrics directly sourced from handloom weaving cooperatives.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-maroon-900 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-slate-900 text-base">
                    Express Pan-India
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Safe, insured 2-4 day shipping with tamper-evident luxury keepsake boxes.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-100 text-maroon-900 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <RotateCcw className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-serif font-bold text-slate-900 text-base">
                    Effortless Returns
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Hassle-free 7-day doorstep return pickup and instant store credit/refund.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= VIP PRIVÉ NEWSLETTER ================= */}
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto relative rounded-3xl overflow-hidden bg-white p-8 sm:p-14 border border-rose-200/50 shadow-2xl text-center">
            <div className="absolute top-0 right-0 w-80 h-80 bg-rose-200/30 rounded-full blur-3xl -z-10" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-200/20 rounded-full blur-3xl -z-10" />

            <div className="max-w-xl mx-auto space-y-4">
              <span className="text-maroon-800 text-xs font-bold tracking-widest uppercase">
                Siya Vastra Privé Circle
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900">
                Receive Early Access to Artisan Releases
              </h2>
              <p className="text-slate-600 text-sm">
                Join our private circle to enjoy complimentary styling consultations, secret festive previews,
                and ₹1,500 welcome credit on your first order.
              </p>

              {newsletterSubscribed ? (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-maroon-900 text-sm font-semibold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-maroon-700" />
                  <span>Welcome to Siya Vastra Privé. We have sent your invitation code.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto pt-2"
                >
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="flex-1 px-4 py-3 rounded-2xl border border-rose-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-rose-800"
                  />
                  <button
                    type="submit"
                    className="btn-maroon-solid px-6 py-3 rounded-2xl font-semibold text-sm shadow-md transition-colors flex-shrink-0"
                  >
                    Join Privé
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter
        onSelectCollection={(target) =>
          navigateToCollections({
            audience: target.audience,
            occasion: target.occasion,
            q: target.query,
          })
        }
      />
    </div>
  );
};
