import React, { useId } from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  showTagline?: boolean;
}

/**
 * Unified Siya Vastra Haute Couture crest + wordmark emblem.
 * Matches /favicon.svg so the browser tab, navbar, footer, and auth headers share one bespoke identity.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  showTagline = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `sv-bg-${uid}`;
  const goldId = `sv-gold-${uid}`;
  const iconDim = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const titleText = size === 'sm' ? 'text-xl' : 'text-2xl';
  const isDark = variant === 'dark';

  return (
    <div className="inline-flex items-center gap-3 group">
      <div
        className={`${iconDim} flex-shrink-0 transition-transform duration-300 group-hover:scale-105 drop-shadow-sm`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id={bgId} x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#be123c" />
              <stop offset="50%" stopColor="#881337" />
              <stop offset="100%" stopColor="#4c0519" />
            </linearGradient>
            <linearGradient id={goldId} x1="10" y1="8" x2="54" y2="56" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="45%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>

          <rect
            x="2"
            y="2"
            width="60"
            height="60"
            rx="16"
            fill={`url(#${bgId})`}
            stroke={`url(#${goldId})`}
            strokeWidth="2.5"
          />
          <rect
            x="6.5"
            y="6.5"
            width="51"
            height="51"
            rx="12"
            stroke={`url(#${goldId})`}
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <path d="M32 10.5L35 14.5L32 17L29 14.5L32 10.5Z" fill={`url(#${goldId})`} />
          <circle cx="24.5" cy="14" r="1.2" fill="#fde68a" fillOpacity="0.85" />
          <circle cx="39.5" cy="14" r="1.2" fill="#fde68a" fillOpacity="0.85" />
          <path
            d="M21 49.5H43"
            stroke={`url(#${goldId})`}
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeOpacity="0.7"
          />
          <circle cx="32" cy="49.5" r="1.8" fill={`url(#${goldId})`} />
          <text
            x="32"
            y="41.5"
            textAnchor="middle"
            fill={`url(#${goldId})`}
            fontFamily="Georgia, 'Times New Roman', serif"
            fontWeight="700"
            fontStyle="italic"
            fontSize="25"
            letterSpacing="-1"
          >
            SV
          </text>
        </svg>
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
