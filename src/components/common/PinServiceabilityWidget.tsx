import React, { useEffect, useState } from 'react';
import { Truck, CheckCircle2, RefreshCw } from 'lucide-react';
import { addressService, PinServiceabilityDTO } from '@/services/addressService';

interface PinServiceabilityWidgetProps {
  initialPin?: string;
}

export const PinServiceabilityWidget: React.FC<PinServiceabilityWidgetProps> = ({
  initialPin = '',
}) => {
  const [pinInput, setPinInput] = useState<string>(initialPin);
  const [etaResult, setEtaResult] = useState<PinServiceabilityDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const checkPin = async (pinToCheck: string) => {
    const clean = pinToCheck.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await addressService.checkServiceability(clean);
      setEtaResult(res);
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setEtaResult(null);
      setError(apiErr.message || 'PIN code not serviceable');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const cleanInit = initialPin.trim();
    if (cleanInit && /^[1-9][0-9]{5}$/.test(cleanInit)) {
      setPinInput(cleanInit);
      checkPin(cleanInit);
    }
  }, [initialPin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await checkPin(pinInput);
  };

  return (
    <div className="rounded-2xl border border-rose-200/80 bg-[#faf8f6] p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Truck className="w-3.5 h-3.5 text-[#881337]" />
          <span>PIN Serviceability & Delivery ETA</span>
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          maxLength={6}
          value={pinInput}
          onChange={(e) => setPinInput(e.target.value.replace(/[^0-9]/g, ''))}
          placeholder="6-digit PIN (e.g. 560076)"
          aria-label="Delivery PIN code check"
          className="flex-1 min-w-0 px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-3 py-1.5 rounded-xl bg-white hover:bg-rose-50 text-[#881337] border border-rose-300 text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
        >
          {loading && <RefreshCw className="w-3 h-3 animate-spin" />}
          <span>{loading ? '...' : 'Check ETA'}</span>
        </button>
      </form>

      {error && <p className="text-[11px] font-semibold text-red-700">{error}</p>}

      {etaResult && (
        <div className="flex items-start gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-[11px] text-emerald-800 font-semibold">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0 mt-0.5" />
          <span>{etaResult.bannerText}</span>
        </div>
      )}
    </div>
  );
};
