import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, Copy, Sparkles, Tag, X } from 'lucide-react';
import { AvailableCouponDTO, couponService } from '@/services/couponService';

interface SideDealsDrawerProps {
  onShopOffers?: () => void;
}

const FALLBACK_COUPONS: AvailableCouponDTO[] = [
  {
    code: 'PRIVE1500',
    description: 'Flat ₹1,500 off orders above ₹10,000',
    discountType: 'FLAT',
    discountValue: 1500,
    minOrderAmount: 10000,
  },
  {
    code: 'SILK10',
    description: 'Extra 10% off pure silk sarees & couture',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrderAmount: 5000,
    maxDiscountAmount: 5000,
  },
];

export const SideDealsDrawer: React.FC<SideDealsDrawerProps> = ({ onShopOffers }) => {
  const [open, setOpen] = useState(false);
  const [coupons, setCoupons] = useState<AvailableCouponDTO[]>(FALLBACK_COUPONS);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    couponService
      .getAvailableCoupons()
      .then((list) => {
        if (active && Array.isArray(list) && list.length > 0) {
          setCoupons(list);
        }
      })
      .catch(() => {
        // Keep fallback promotional codes
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCopy = (code: string) => {
    couponService.saveCode(code);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2200);
  };

  return (
    <div className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex items-center">
      {open && (
        <div
          role="dialog"
          aria-label="Siya Vastra Privé Offers"
          className="mr-1 w-72 sm:w-80 rounded-l-3xl bg-white border border-r-0 border-amber-400/40 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-right-4 duration-200"
        >
          <div className="bg-gradient-to-r from-[#500724] to-[#881337] px-4 py-3 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="font-serif font-bold text-sm">Privé Festive Offers</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close offers drawer"
              className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5 bg-[#faf8f6] max-h-72 overflow-y-auto">
            {coupons.map((coupon) => {
              const isCopied = copiedCode === coupon.code;
              return (
                <div
                  key={coupon.code}
                  className="p-3 rounded-2xl bg-white border border-rose-200/80 shadow-2xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 border border-rose-200 font-mono text-xs font-extrabold text-[#881337]">
                      <Tag className="w-3 h-3" />
                      {coupon.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(coupon.code)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#881337] hover:bg-[#6b0f2c] text-white text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-300" />
                          <span>Saved!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">{coupon.description}</p>
                </div>
              );
            })}

            {onShopOffers && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onShopOffers();
                }}
                className="w-full py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#500724] text-xs font-bold transition-colors cursor-pointer"
              >
                Shop Festive Collection →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Right-Edge Vertical Tab */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle Privé Festive Offers"
        className="bg-gradient-to-b from-[#500724] via-[#881337] to-[#6b0f2c] text-amber-200 border border-r-0 border-amber-300/45 rounded-l-2xl px-2 py-4 shadow-xl hover:brightness-110 transition-all cursor-pointer flex flex-col items-center gap-2"
      >
        <ChevronLeft className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
        <span
          className="text-[10px] sm:text-[11px] font-extrabold tracking-widest uppercase whitespace-nowrap"
          style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
        >
          UP TO ₹1,500 OFF
        </span>
      </button>
    </div>
  );
};
