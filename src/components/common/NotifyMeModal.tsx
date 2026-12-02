import React, { useEffect, useState } from 'react';
import { Bell, CheckCircle2, Mail, RefreshCw, Sparkles, X } from 'lucide-react';
import { stockAlertService } from '@/services/stockAlertService';
import { ProductDTO } from '@/services/productService';

interface NotifyMeModalProps {
  product: ProductDTO | null;
  defaultEmail?: string;
  defaultName?: string;
  onClose: () => void;
  onSubscribed: (productId: number, message: string) => void;
}

export const NotifyMeModal: React.FC<NotifyMeModalProps> = ({
  product,
  defaultEmail = '',
  defaultName = '',
  onClose,
  onSubscribed,
}) => {
  const [email, setEmail] = useState(defaultEmail);
  const [customerName, setCustomerName] = useState(defaultName);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setEmail(defaultEmail);
    setCustomerName(defaultName);
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [product?.id, defaultEmail, defaultName]);

  if (!product) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address so we can notify you.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await stockAlertService.subscribe(product.id, trimmedEmail, customerName);
      setSuccessMsg(res.message);
      onSubscribed(product.id, res.message);
    } catch (err: unknown) {
      const apiErr = err as { message?: string };
      setErrorMsg(apiErr.message || 'Unable to save Back-in-Stock alert right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notify-modal-title"
    >
      <div className="bg-white rounded-3xl max-w-md w-full border border-rose-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-[#500724] via-[#881337] to-[#9f1239] px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
              <Bell className="w-4 h-4 text-amber-200" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-amber-200 block">
                Priority Restock Concierge
              </span>
              <h3 id="notify-modal-title" className="font-serif font-bold text-base">
                Notify Me When Available
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Back-in-Stock dialog"
            className="p-1.5 rounded-xl hover:bg-white/15 text-white/80 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#faf8f6] border border-rose-100">
            <img
              src={product.imageUrls?.[0] || '/images/sarees/banarasi-emerald.jpg'}
              alt={product.name}
              className="w-14 h-16 rounded-xl object-cover border border-rose-100 flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="font-serif font-bold text-slate-900 text-sm line-clamp-1">
                {product.name}
              </p>
              <p className="text-xs font-bold text-[#881337] mt-0.5">
                ₹{Number(product.price).toLocaleString('en-IN')}
              </p>
              <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-rose-100 text-[#881337] text-[10px] font-bold">
                Currently Sold Out
              </span>
            </div>
          </div>

          {successMsg ? (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-700 leading-relaxed">{successMsg}</p>
              <button
                type="button"
                onClick={onClose}
                className="w-full btn-maroon-solid py-3 rounded-2xl text-xs font-semibold cursor-pointer"
              >
                Continue Exploring Couture
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#881337] flex-shrink-0 mt-0.5" />
                <span>
                  Our handloom weaves restock in small batches. Enter your email to get an instant alert the moment artisans restock this creation.
                </span>
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-rose-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Your Name (optional)
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Ananya Sharma"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-rose-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-3 rounded-2xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 btn-maroon-solid py-3 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Bell className="w-3.5 h-3.5 text-amber-200" />
                  )}
                  <span>{submitting ? 'Activating Alert...' : 'Notify Me via Email'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
