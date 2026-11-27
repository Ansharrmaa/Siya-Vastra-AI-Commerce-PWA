import React, { useState } from 'react';
import { LocateFixed, MapPin, Navigation, RefreshCw, Edit3, Check, X } from 'lucide-react';
import { LiveDeliveryLocation, locationService } from '@/services/locationService';

interface LiveLocationControlProps {
  location: LiveDeliveryLocation | null;
  onLocationChange: (loc: LiveDeliveryLocation | null) => void;
  disabled?: boolean;
  compact?: boolean;
}

export const LiveLocationControl: React.FC<LiveLocationControlProps> = ({
  location,
  onLocationChange,
  disabled = false,
  compact = false,
}) => {
  const [isDetecting, setIsDetecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [draftLine1, setDraftLine1] = useState(location?.addressLine1 || '');
  const [draftCity, setDraftCity] = useState(location?.city || '');
  const [draftState, setDraftState] = useState(location?.state || '');
  const [draftPin, setDraftPin] = useState(location?.postalCode || '');

  const syncDrafts = (loc: LiveDeliveryLocation | null) => {
    setDraftLine1(loc?.addressLine1 || '');
    setDraftCity(loc?.city || '');
    setDraftState(loc?.state || '');
    setDraftPin(loc?.postalCode || '');
  };

  const handleDetectLiveLocation = async () => {
    if (disabled) return;
    setError(null);
    setIsDetecting(true);
    try {
      const detected = await locationService.detectLiveLocation();
      onLocationChange(detected);
      syncDrafts(detected);
      setIsEditing(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to detect your live location.';
      setError(msg);
    } finally {
      setIsDetecting(false);
    }
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftLine1.trim() || !draftCity.trim() || !draftState.trim() || !draftPin.trim()) {
      setError('Please enter street address, city, state, and PIN code.');
      return;
    }
    setError(null);
    const saved: LiveDeliveryLocation = {
      addressLine1: draftLine1.trim(),
      addressLine2: location?.addressLine2 || '',
      city: draftCity.trim(),
      state: draftState.trim(),
      postalCode: draftPin.trim(),
      country: 'India',
      latitude: location?.latitude,
      longitude: location?.longitude,
      accuracyMeters: location?.accuracyMeters,
      formattedAddress: [draftLine1.trim(), draftCity.trim(), draftState.trim(), draftPin.trim(), 'India'].join(', '),
      source: location?.source === 'gps' ? 'gps' : 'manual',
      capturedAt: new Date().toISOString(),
    };
    locationService.saveLocation(saved);
    onLocationChange(saved);
    setIsEditing(false);
  };

  const handleClear = () => {
    locationService.clearLocation();
    onLocationChange(null);
    syncDrafts(null);
    setError(null);
    setIsEditing(false);
  };

  return (
    <div
      className={`rounded-2xl border border-rose-200/80 bg-rose-50/40 ${
        compact ? 'p-3.5' : 'p-4'
      } space-y-3`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#881337] text-white flex items-center justify-center flex-shrink-0">
            <MapPin className="w-3.5 h-3.5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Live Delivery Location</p>
            <p className="text-[10px] text-slate-500">
              Pin current GPS location for express insured delivery
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={disabled || isDetecting}
          onClick={handleDetectLiveLocation}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-[#881337] border border-rose-300 text-xs font-semibold shadow-sm transition-all disabled:opacity-50 cursor-pointer"
        >
          {isDetecting ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <LocateFixed className="w-3.5 h-3.5" />
          )}
          <span>{isDetecting ? 'Locating...' : location ? 'Refresh Live GPS' : 'Use Live Location'}</span>
        </button>
      </div>

      {error && (
        <div className="text-[11px] text-red-800 bg-red-50 border border-red-200 rounded-xl px-3 py-2 flex items-start justify-between gap-2">
          <span>{error}</span>
          {!isEditing && !disabled && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="text-[11px] font-bold text-[#881337] underline whitespace-nowrap cursor-pointer"
            >
              Enter manually
            </button>
          )}
        </div>
      )}

      {location && !isEditing && (
        <div className="bg-white rounded-xl border border-rose-100 p-3 space-y-1.5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
              <Navigation className="w-2.5 h-2.5" />
              {location.source === 'gps' ? 'Live GPS Captured' : 'Delivery Pin Saved'}
            </span>
            {!disabled && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    syncDrafts(location);
                    setIsEditing(true);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#881337] cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-slate-400 hover:text-red-600 cursor-pointer"
                  aria-label="Clear saved delivery location"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <p className="text-xs font-semibold text-slate-800 leading-snug">
            {location.formattedAddress}
          </p>

          {(location.latitude !== undefined && location.longitude !== undefined) && (
            <p className="text-[10px] text-slate-500 font-mono">
              Lat {location.latitude.toFixed(5)}, Lng {location.longitude.toFixed(5)}
              {location.accuracyMeters ? ` · ±${location.accuracyMeters}m accuracy` : ''}
            </p>
          )}
        </div>
      )}

      {!location && !isEditing && !disabled && (
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span>Or set a delivery PIN manually before checkout</span>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="font-semibold text-[#881337] hover:underline cursor-pointer"
          >
            Add Address / PIN
          </button>
        </div>
      )}

      {isEditing && !disabled && (
        <form onSubmit={handleSaveManual} className="bg-white rounded-xl border border-rose-200 p-3 space-y-2.5">
          <div className="text-[11px] font-bold text-slate-700">Set Delivery Address</div>
          <input
            type="text"
            value={draftLine1}
            onChange={(e) => setDraftLine1(e.target.value)}
            placeholder="Street / House No. / Landmark"
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={draftCity}
              onChange={(e) => setDraftCity(e.target.value)}
              placeholder="City"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
            />
            <input
              type="text"
              value={draftState}
              onChange={(e) => setDraftState(e.target.value)}
              placeholder="State"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
            />
            <input
              type="text"
              value={draftPin}
              onChange={(e) => setDraftPin(e.target.value)}
              placeholder="PIN Code"
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg btn-maroon-solid text-[11px] font-semibold cursor-pointer"
            >
              <Check className="w-3 h-3" />
              <span>Save Location</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
