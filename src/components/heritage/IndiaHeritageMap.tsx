import React from 'react';
import { MapPin } from 'lucide-react';
import { IndianStateCouture } from '@/data/indianStateCouture';

interface IndiaHeritageMapProps {
  states: IndianStateCouture[];
  activeStateId: string;
  onSelectState: (stateId: string) => void;
}

/**
 * Stylized Quiet-Luxury interactive India Heritage Map with clickable craft-cluster pins.
 * Pairs seamlessly with the keyboard-accessible state list on all screen sizes.
 */
export const IndiaHeritageMap: React.FC<IndiaHeritageMapProps> = ({
  states,
  activeStateId,
  onSelectState,
}) => {
  const activeState = states.find((s) => s.id === activeStateId) || states[0];

  return (
    <div className="relative rounded-3xl quiet-luxury-sandstone border gold-hairline p-4 overflow-hidden">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#881337]">
          <MapPin className="w-3.5 h-3.5 text-amber-600" />
          Interactive Craft Map
        </span>
        {activeState && (
          <span className="px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-sm border gold-hairline text-[10px] font-bold text-[#881337]">
            {activeState.name} · {activeState.giTags.length} GI Craft
            {activeState.giTags.length === 1 ? '' : 's'}
          </span>
        )}
      </div>

      {/* Stylized India Silhouette + Pin Layer */}
      <div className="relative w-full aspect-[4/4.3] max-w-[340px] mx-auto select-none">
        <svg
          viewBox="0 0 100 108"
          className="w-full h-full drop-shadow-sm"
          aria-label="Stylized map of India showing traditional weaving clusters"
        >
          {/* Decorative latitude/longitude hairlines */}
          <line x1="8" y1="35" x2="92" y2="35" stroke="rgba(212,175,55,0.22)" strokeWidth="0.4" strokeDasharray="2 2" />
          <line x1="8" y1="65" x2="92" y2="65" stroke="rgba(212,175,55,0.22)" strokeWidth="0.4" strokeDasharray="2 2" />
          <line x1="45" y1="6" x2="45" y2="100" stroke="rgba(212,175,55,0.22)" strokeWidth="0.4" strokeDasharray="2 2" />

          {/* Clean stylized outline of India */}
          <path
            d="M34 6 L43 10 L46 18 L43 24 L53 29 L64 31 L73 30 L82 27 L91 31 L89 39 L84 44 L80 41 L75 43 L68 48 L65 53 L58 58 L51 66 L46 76 L43 87 L39 94 L35 89 L31 76 L27 62 L24 52 L17 51 L14 45 L21 41 L18 35 L25 28 L29 20 L27 12 Z"
            fill="#fcfaf7"
            stroke="#c59b27"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
        </svg>

        {/* Interactive State Pins */}
        {states.map((state) => {
          const isActive = state.id === activeStateId;
          return (
            <button
              key={state.id}
              type="button"
              onClick={() => onSelectState(state.id)}
              aria-label={`Inspect ${state.name} traditional attire`}
              aria-pressed={isActive}
              style={{
                left: `${state.mapCoords.x}%`,
                top: `${state.mapCoords.y}%`,
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none cursor-pointer"
            >
              {isActive && (
                <span className="absolute inset-0 -m-1.5 rounded-full bg-[#881337]/30 animate-ping" />
              )}
              <span
                className={`relative flex items-center justify-center rounded-full transition-all shadow-sm ${
                  isActive
                    ? 'w-4 h-4 bg-[#881337] ring-2 ring-amber-300 scale-110'
                    : 'w-2.5 h-2.5 bg-amber-600/80 hover:bg-[#881337] hover:scale-125 ring-1 ring-white'
                }`}
              />
              <span
                className={`pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shadow-md border transition-opacity ${
                  isActive
                    ? 'opacity-100 bg-[#881337] text-white border-amber-300/60 z-20'
                    : 'opacity-0 group-hover:opacity-100 group-focus:opacity-100 bg-white/95 text-slate-900 border-amber-400/40 z-10'
                }`}
              >
                {state.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
