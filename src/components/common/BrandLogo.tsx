import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

/**
 * Unified Siya Vastra Haute Couture crest emblem + wordmark lockup.
 * Matches /favicon.png across the browser tab, navbar, footer, and auth headers.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  showTagline = true,
}) => {
  const iconDim = size === 'sm' ? 'w-10 h-10 rounded-xl' : 'w-12 h-12 rounded-2xl';
  const titleText = size === 'sm' ? 'text-xl' : 'text-2xl';
  const isDark = variant === 'dark';

  return (
    <div className="inline-flex items-center gap-3 group">
      <div
        className={`${iconDim} flex-shrink-0 overflow-hidden bg-[#4a1220] border border-amber-400/70 shadow-md shadow-rose-950/20 transition-transform duration-300 group-hover:scale-105`}
      >
        <img
          src="/images/brand/siya-vastra-crest.png"
          alt="Siya Vastra royal crest monogram"
          className="w-full h-full object-cover"
        />
      </div>

      <div>
        <span
          className={`${titleText} font-serif font-extrabold tracking-tight block leading-none transition-colors ${
            isDark
              ? 'text-white group-hover:text-rose-200'
              : 'text-slate-900 group-hover:text-rose-900'
          }`}
        >
          Siya{' '}
          <span className={isDark ? 'text-rose-400' : 'text-[#881337]'}>
            Vastra
          </span>
        </span>
        {showTagline && (
          <span
            className={`block text-[10px] tracking-[0.2em] uppercase font-semibold mt-0.5 ${
              isDark ? 'text-amber-300/85' : 'text-rose-950/70'
            }`}
          >
            Haute Couture &amp; Heritage
          </span>
        )}
      </div>
    </div>
  );
};
