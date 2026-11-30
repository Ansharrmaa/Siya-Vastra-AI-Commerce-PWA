import React, { useEffect, useState } from 'react';
import { Tag, CheckCircle2, RefreshCw, X } from 'lucide-react';
import {
  AvailableCouponDTO,
  CouponEvaluationDTO,
  couponService,
} from '@/services/couponService';

interface CouponBoxProps {
  appliedCoupon: CouponEvaluationDTO | null;
  onCouponChange: (coupon: CouponEvaluationDTO | null) => void;
  disabled?: boolean;
}

export const CouponBox: React.FC<CouponBoxProps> = ({
  appliedCoupon,
  onCouponChange,
  disabled = false,
}) => {
  const [codeInput, setCodeInput] = useState<string>(appliedCoupon?.code || '');
  const [availableCoupons, setAvailableCoupons] = useState<AvailableCouponDTO[]>([]);
  const [isApplying, setIsApplying] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    couponService
      .getAvailableCoupons()
      .then(setAvailableCoupons)
      .catch(() => setAvailableCoupons([]));
  }, []);

  useEffect(() => {
    if (appliedCoupon?.code) {
      setCodeInput(appliedCoupon.code);
    }
  }, [appliedCoupon?.code]);

  const applyCode = async (rawCode: string) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) {
      setError('Enter a promo code to apply.');
      return;
    }
    setError(null);
    setIsApplying(true);
    try {
      const evaluated = await couponService.validateCoupon(clean);
      setCodeInput(evaluated.code);
      onCouponChange(evaluated);
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setError(apiErr.message || 'Unable to apply promo code.');
    } finally {
      setIsApplying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    await applyCode(codeInput);
  };

  const handleRemove = () => {
    couponService.clearSavedCode();
    setCodeInput('');
    setError(null);
    onCouponChange(null);
  };

  return (
    <div className="rounded-2xl border border-rose-200/80 bg-rose-50/40 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900">
          <Tag className="w-3.5 h-3.5 text-[#881337]" />
          <span>Privé Promo Code</span>
        </span>
        {appliedCoupon && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            Save ₹{Number(appliedCoupon.discountAmount).toLocaleString('en-IN')}
          </span>
        )}
      </div>

      {appliedCoupon ? (
        <div className="flex items-center justify-between gap-2 bg-white border border-emerald-200 rounded-xl px-3 py-2 shadow-sm">
          <div className="min-w-0">
            <span className="text-xs font-extrabold font-mono text-emerald-800 block">
              {appliedCoupon.code} Applied
            </span>
            <span className="text-[10px] text-slate-500 block truncate">
              {appliedCoupon.description}
            </span>
          </div>
          {!disabled && (
            <button
              type="button"
              onClick={handleRemove}
              aria-label="Remove promo code"
              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            disabled={disabled || isApplying}
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            placeholder="e.g. PRIVE1500"
            aria-label="Promo code"
            className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-rose-200 bg-white text-xs font-mono uppercase text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#881337] disabled:bg-slate-50"
          />
          <button
            type="submit"
            disabled={disabled || isApplying}
            className="px-3.5 py-2 rounded-xl btn-maroon-solid text-xs font-semibold flex items-center gap-1 disabled:opacity-50 cursor-pointer"
          >
            {isApplying && <RefreshCw className="w-3 h-3 animate-spin" />}
            <span>{isApplying ? '...' : 'Apply'}</span>
          </button>
        </form>
      )}

      {error && <p className="text-[11px] font-semibold text-red-700">{error}</p>}

      {!appliedCoupon && !disabled && availableCoupons.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {availableCoupons.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => applyCode(c.code)}
              title={c.description}
              className="px-2 py-0.5 rounded-full bg-white border border-rose-200 text-[10px] font-bold font-mono text-[#881337] hover:bg-rose-100 cursor-pointer"
            >
              {c.code}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
