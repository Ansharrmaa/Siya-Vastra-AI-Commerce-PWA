import React, { useState } from 'react';
import indiaMap from '@svg-maps/india';
import { MapPin } from 'lucide-react';
import { IndianStateCouture } from '@/data/indianStateCouture';

interface IndiaHeritageMapProps {
  states: IndianStateCouture[];
  activeStateId: string;
  onSelectState: (stateId: string) => void;
}

interface SvgLocation {
  id: string;
  name: string;
  path: string;
}

/**
 * Interactive state-divided India SVG map powered by @svg-maps/india.
 * Clicking or hovering any heritage state highlights its exact geographic boundary.
 */
export const IndiaHeritageMap: React.FC<IndiaHeritageMapProps> = ({
  states,
  activeStateId,
  onSelectState,
}) => {
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  const activeState = states.find((s) => s.id === activeStateId) || states[0];
  const svgToCoutureMap = new Map<string, IndianStateCouture>();
  states.forEach((s) => svgToCoutureMap.set(s.svgId, s));

  const locations = (indiaMap as { viewBox: string; locations: SvgLocation[] }).locations || [];
  const viewBox = (indiaMap as { viewBox: string }).viewBox || '0 0 612 696';

  return (
    <div className="relative h-full rounded-3xl quiet-luxury-sandstone border gold-hairline p-4 sm:p-5 overflow-hidden flex flex-col justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#881337]">
          <MapPin className="w-3.5 h-3.5 text-amber-600" />
          State-Divided Craft Map of India
        </span>
        <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-sm border gold-hairline text-[11px] font-bold text-[#881337] shadow-2xs">
          {hoveredName ||
            `${activeState.name} · ${
              activeState.isAvailable ? 'Available Now' : 'Not Available Yet'
            }`}
        </span>
      </div>

      {/* Real State-Divided SVG Map */}
      <div className="relative w-full max-w-[460px] mx-auto select-none">
        <svg
          viewBox={viewBox}
          className="w-full h-auto drop-shadow-sm"
          role="img"
          aria-label="Interactive state-divided map of India"
        >
          {locations.map((loc) => {
            const matchedState = svgToCoutureMap.get(loc.id);
            const isActive = matchedState?.id === activeStateId;
            const isInteractive = Boolean(matchedState);

            return (
              <path
                key={loc.id}
                id={`india-state-${loc.id}`}
                d={loc.path}
                onClick={() => {
                  if (matchedState) onSelectState(matchedState.id);
                }}
                onMouseEnter={() =>
                  setHoveredName(
                    matchedState
                      ? `${matchedState.name} · ${
                          matchedState.isAvailable ? 'Available Now' : 'Not Available Yet'
                        }`
                      : loc.name
                  )
                }
                onMouseLeave={() => setHoveredName(null)}
                role={isInteractive ? 'button' : undefined}
                tabIndex={isInteractive ? 0 : undefined}
                aria-label={
                  matchedState
                    ? `Inspect ${matchedState.name} traditional attire`
                    : loc.name
                }
                aria-pressed={isInteractive ? isActive : undefined}
                onKeyDown={(e) => {
                  if (matchedState && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onSelectState(matchedState.id);
                  }
                }}
                fill={
                  isActive
                    ? '#881337'
                    : isInteractive
                    ? '#fcfaf7'
                    : '#efe4d6'
                }
                stroke={isActive ? '#fde68a' : '#b48a28'}
                strokeWidth={isActive ? 1.8 : 0.75}
                className={
                  isInteractive
                    ? 'cursor-pointer transition-colors duration-200 hover:fill-[#f3d5dc] focus:outline-none focus:fill-[#f3d5dc]'
                    : 'opacity-70'
                }
              />
            );
          })}
        </svg>
      </div>

      {/* Map Legend */}
      <div className="mt-3 pt-2.5 border-t gold-hairline flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-600">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#881337] border border-amber-300" />
            <span>Selected State</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#fcfaf7] border border-[#b48a28]" />
            <span>Heritage Couture Available</span>
          </span>
        </div>
        <span className="font-semibold text-[#881337]">Click any highlighted state</span>
      </div>
    </div>
  );
};
