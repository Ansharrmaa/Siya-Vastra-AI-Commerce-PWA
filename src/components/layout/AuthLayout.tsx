import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ShieldCheck, Truck, Scissors, Star, ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: string;
}

const SHOWCASE_LOOKS = [
  {
    image: '/images/couture/womens-jodhpuri-pastel-lehenga.jpg',
    tag: 'Bridal Trousseau',
    caption: 'Hand-sewn zardozi & heirloom weaves',
  },
  {
    image: '/images/sarees/banarasi-emerald.jpg',
    tag: 'Varanasi Atelier',
    caption: 'Pure Katan mulberry silk & antique zari',
  },
  {
    image: '/images/couture/mens-sherwani-ivory.jpg',
    tag: 'Royal Groom',
    caption: 'Ivory raw silk sherwanis & handloom safas',
  },
];

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  badge = 'Siya Vastra Privé Access',
}) => {
  const [lookIdx, setLookIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLookIdx((prev) => (prev + 1) % SHOWCASE_LOOKS.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, []);

  const activeLook = SHOWCASE_LOOKS[lookIdx];

  return (
    <div className="min-h-screen flex flex-col selection:bg-[#881337] selection:text-white relative overflow-hidden bg-gradient-to-br from-[#fcfaf7] via-[#f8f0e6] to-[#f3e5da]">
      {/* Ambient Luxury Maroon & Gold Radial Glows */}
      <div className="absolute -top-20 -left-20 w-[420px] h-[420px] bg-[#881337]/10 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-[420px] h-[420px] bg-amber-300/20 rounded-full blur-3xl -z-10 pointer-events-none" />
      <div className="absolute -bottom-24 left-1/3 w-96 h-96 bg-rose-200/30 rounded-full blur-3xl -z-10 pointer-events-none" />

      {/* Floating Glassmorphic Header */}
      <header className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 pb-2 flex items-center justify-between">
        <Link to="/" className="flex items-center group">
          <BrandLogo variant="light" size="sm" showTagline={false} />
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#881337] hover:bg-white px-3.5 py-2 rounded-full bg-white/70 backdrop-blur-md border gold-hairline shadow-xs transition-all hover:-translate-x-0.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Glassmorphic Couture Showcase (lg+) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col gap-4">
            <div className="relative h-[500px] rounded-3xl overflow-hidden border gold-hairline shadow-2xl bg-[#3d0717]">
              <img
                src={activeLook.image}
                alt={activeLook.tag}
                className="w-full h-full object-cover object-top transition-all duration-700"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(24,4,10,0.28) 0%, rgba(24,4,10,0.08) 42%, rgba(24,4,10,0.88) 100%)',
                }}
              />

              {/* Top Floating Glass Pills */}
              <div className="absolute top-4 inset-x-4 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/25 text-amber-200 text-[11px] font-bold tracking-wide">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>{badge}</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/25 text-white text-[11px] font-bold">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>4.9 · 25k+ Patrons</span>
                </span>
              </div>

              {/* Look Dots */}
              <div className="absolute bottom-[176px] inset-x-0 flex items-center justify-center gap-1.5">
                {SHOWCASE_LOOKS.map((look, i) => (
                  <button
                    key={look.tag}
                    type="button"
                    aria-label={`View ${look.tag}`}
                    onClick={() => setLookIdx(i)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      i === lookIdx ? 'w-5 bg-amber-300' : 'w-1.5 bg-white/50 hover:bg-white/80'
                    }`}
                  />
                ))}
              </div>

              {/* Bottom Frosted Glassmorphic Atelier Card */}
              <div className="absolute inset-x-3.5 bottom-3.5 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 p-4 text-white space-y-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-200 block">
                    {activeLook.tag} · {activeLook.caption}
                  </span>
                  <h1 className="text-2xl font-serif font-bold tracking-tight mt-0.5">
                    Welcome to <em className="italic font-serif text-amber-200">Siya Vastra</em>.
                  </h1>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/20 text-[10px]">
                  <div className="flex items-center gap-1.5">
                    <Scissors className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="font-semibold leading-tight text-white/95">Custom Tailoring</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="font-semibold leading-tight text-white/95">Silk Mark Pure</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <span className="font-semibold leading-tight text-white/95">Insured Express</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Floating Glassmorphic Auth Form Card */}
          <div className="w-full lg:col-span-7 max-w-xl mx-auto">
            <div className="rounded-3xl bg-white/90 backdrop-blur-xl shadow-2xl border gold-hairline overflow-hidden transition-all">
              {/* Royal Maroon-to-Gold Top Hairline Bar */}
              <div className="h-1.5 w-full bg-gradient-to-r from-[#500724] via-[#881337] to-[#d97706]" />

              <div className="p-6 sm:p-10">
                <div className="mb-6 space-y-1.5">
                  <span className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-[#881337] text-[10px] font-bold uppercase tracking-wider mb-1">
                    <Sparkles className="w-3 h-3" />
                    <span>{badge}</span>
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 tracking-tight">
                    {title}
                  </h2>
                  {subtitle && <p className="text-sm text-slate-600 font-light">{subtitle}</p>}
                </div>

                {children}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
