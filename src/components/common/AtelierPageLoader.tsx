import React from 'react';
import { Sparkles } from 'lucide-react';

interface AtelierPageLoaderProps {
  message?: string;
  subtext?: string;
}

export const AtelierPageLoader: React.FC<AtelierPageLoaderProps> = ({
  message = 'Curating Handloom Couture…',
  subtext = 'Siya Vastra · Heritage & Haute Couture',
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-gradient-to-br from-[#fcfaf7] via-[#f8f0e6] to-[#f3e5da]"
    >
      {/* Soft Ambient Royal Glows */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-[#881337]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-amber-300/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full max-w-sm rounded-3xl bg-white/85 backdrop-blur-xl border gold-hairline shadow-2xl p-8 text-center space-y-5 overflow-hidden">
        {/* Top Royal Maroon-Gold Bar */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#500724] via-[#881337] to-[#d97706]" />

        {/* Crest with Rotating Gold Halo */}
        <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-amber-400/30 border-t-[#881337] border-r-amber-500 animate-spin" />
          <div className="w-14 h-14 rounded-full overflow-hidden border border-amber-300/60 shadow-md bg-[#500724] flex items-center justify-center animate-pulse">
            <img
              src="/images/brand/siya-vastra-crest.png"
              alt="Siya Vastra"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-2xl font-serif font-extrabold tracking-tight text-slate-900">
            Siya <span className="text-[#881337]">Vastra</span>
          </div>
          <p className="inline-flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-[#881337]">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>{message}</span>
          </p>
          <p className="text-[11px] text-slate-500 font-light">{subtext}</p>
        </div>

        {/* Gold Shimmer Progress Bar */}
        <div className="h-1.5 w-full rounded-full bg-rose-100/80 overflow-hidden">
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#500724] via-[#d97706] to-[#881337] animate-gold-sweep" />
        </div>
      </div>
    </div>
  );
};
