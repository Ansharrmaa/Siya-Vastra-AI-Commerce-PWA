import React, { useState } from 'react';
import { Percent, PlusCircle, Tag, ToggleLeft, ToggleRight, Trash2 } from 'lucide-react';
import { AdminCouponDTO, AdminCreateCouponRequest } from '@/types/admin';

interface AdminPromotionsTabProps {
  coupons: AdminCouponDTO[];
  submitting: boolean;
  onCreateCoupon: (payload: AdminCreateCouponRequest) => Promise<void>;
  onToggleCoupon: (id: number) => Promise<void>;
  onDeleteCoupon: (id: number) => Promise<void>;
}

export const AdminPromotionsTab: React.FC<AdminPromotionsTabProps> = ({
  coupons,
  submitting,
  onCreateCoupon,
  onToggleCoupon,
  onDeleteCoupon,
}) => {
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FLAT'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('15');
  const [minOrderAmount, setMinOrderAmount] = useState('2500');
  const [maxDiscountAmount, setMaxDiscountAmount] = useState('3000');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !description.trim()) return;
    await onCreateCoupon({
      code: code.trim().toUpperCase(),
      description: description.trim(),
      discountType,
      discountValue: Number(discountValue) || 10,
      minOrderAmount: Number(minOrderAmount) || 0,
      maxDiscountAmount:
        discountType === 'PERCENTAGE' && Number(maxDiscountAmount) > 0
          ? Number(maxDiscountAmount)
          : undefined,
      active: true,
    });
    setCode('');
    setDescription('');
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Create Coupon Card */}
        <section className="glass-surface-elevated rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
              <PlusCircle className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-base font-serif font-bold text-slate-900">Create Promo Code</h2>
              <p className="text-[11px] text-slate-500">Launch festive &amp; VIP discounts live</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Code (e.g. DIWALI20) *"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono uppercase bg-white focus:outline-none focus:border-[#881337]"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Offer headline (e.g. 20% off Bridal Silk) *"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as 'PERCENTAGE' | 'FLAT')}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
              >
                <option value="PERCENTAGE">PERCENTAGE (%)</option>
                <option value="FLAT">FLAT (₹)</option>
              </select>
              <input
                type="number"
                min={1}
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                placeholder="Value *"
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                min={0}
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                placeholder="Min Bag ₹"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
              />
              {discountType === 'PERCENTAGE' && (
                <input
                  type="number"
                  min={0}
                  value={maxDiscountAmount}
                  onChange={(e) => setMaxDiscountAmount(e.target.value)}
                  placeholder="Max Cap ₹"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
                />
              )}
            </div>

            <button
              type="submit"
              disabled={submitting || !code.trim() || !description.trim()}
              className="w-full btn-maroon-solid py-2.5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              Launch Coupon
            </button>
          </form>
        </section>

        {/* Coupons List */}
        <section className="lg:col-span-2 glass-surface-elevated rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
                <Tag className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-base font-serif font-bold text-slate-900">Active &amp; Scheduled Campaigns</h2>
                <p className="text-[11px] text-slate-500">Toggle availability or retire old promo codes</p>
              </div>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-50 text-[#881337]">
              {coupons.length} codes
            </span>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {coupons.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No promo codes created yet.</p>
            ) : (
              coupons.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-xs px-2.5 py-1 rounded-lg bg-rose-50 text-[#881337] border border-rose-200/70">
                        {c.code}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                        <Percent className="w-3 h-3 text-[#881337]" />
                        {c.discountType === 'PERCENTAGE'
                          ? `${c.discountValue}% OFF`
                          : `₹${Number(c.discountValue).toLocaleString('en-IN')} OFF`}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          c.active ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {c.active ? 'Active' : 'Paused'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">{c.description}</p>
                    <p className="text-[11px] text-slate-400">
                      Min Bag: ₹{Number(c.minOrderAmount || 0).toLocaleString('en-IN')}
                      {c.maxDiscountAmount
                        ? ` · Max Cap: ₹${Number(c.maxDiscountAmount).toLocaleString('en-IN')}`
                        : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void onToggleCoupon(c.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      {c.active ? (
                        <ToggleRight className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <ToggleLeft className="w-4 h-4 text-slate-400" />
                      )}
                      <span>{c.active ? 'Pause' : 'Activate'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void onDeleteCoupon(c.id)}
                      aria-label={`Delete coupon ${c.code}`}
                      className="p-2 rounded-xl border border-red-100 text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
