import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Package, MapPin, CreditCard, RefreshCw, ArrowRight, FileText, XCircle } from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { paymentService } from '@/services/paymentService';
import { OrderDTO } from '@/types/payment';

const TIMELINE_STEPS = ['CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'] as const;

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<OrderDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  const handleDownloadInvoice = async () => {
    if (!order) return;
    setIsDownloadingPdf(true);
    try {
      await paymentService.downloadInvoicePdf(order.orderNumber);
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  useEffect(() => {
    if (!orderNumber) return;
    paymentService
      .getOrder(orderNumber)
      .then(setOrder)
      .catch((err: { message?: string }) => setError(err.message || 'Unable to load order details'))
      .finally(() => setLoading(false));
  }, [orderNumber]);

  const isSuccess =
    order?.status === 'SUCCESS' || order?.status === 'PAID' || order?.status === 'CONFIRMED';

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f6]">
      <AppHeader />

      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        {loading ? (
          <div className="bg-white rounded-3xl p-12 border border-rose-100 animate-pulse h-80" />
        ) : error || !order ? (
          <div className="bg-white rounded-3xl p-10 border border-red-200 text-center space-y-4">
            <AlertTriangle className="w-10 h-10 text-red-700 mx-auto" />
            <h1 className="text-2xl font-serif font-bold text-slate-900">Order Not Found</h1>
            <p className="text-sm text-slate-500">{error}</p>
            <Link to="/orders" className="btn-maroon-solid px-6 py-3 rounded-2xl text-sm font-semibold inline-block">
              View My Orders
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Hero Status Card */}
            <div className="bg-white rounded-3xl border border-rose-100 shadow-sm p-8 text-center space-y-3">
              <div
                className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${
                  isSuccess ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}
              >
                {isSuccess ? <CheckCircle2 className="w-9 h-9" /> : <AlertTriangle className="w-9 h-9" />}
              </div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#881337]">
                Order #{order.orderNumber}
              </p>
              <h1 className="text-3xl font-serif font-extrabold text-slate-900">
                {order.status === 'SUCCESS'
                  ? 'Order Confirmed — Thank You!'
                  : order.status === 'CONFIRMED'
                  ? 'Cash on Delivery Order Confirmed'
                  : order.status === 'PAID'
                  ? 'Payment Confirmed — Thank You!'
                  : `Order Status: ${order.status}`}
              </h1>
              <p className="text-sm text-slate-500 max-w-lg mx-auto">
                {isSuccess
                  ? 'Your handcrafted Siya Vastra selections are being prepared for white-glove dispatch.'
                  : 'Payment for this order is incomplete. Your shopping bag remains untouched.'}
              </p>

              {isSuccess && (
                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={isDownloadingPdf}
                    onClick={handleDownloadInvoice}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-[#881337] border border-rose-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{isDownloadingPdf ? 'Preparing PDF...' : 'Download GST Invoice (PDF)'}</span>
                  </button>
                </div>
              )}

              {!isSuccess && (order.status === 'PAYMENT_PENDING' || order.status === 'PAYMENT_FAILED') && (
                <div className="pt-2">
                  <Link
                    to={`/checkout?retryOrder=${order.orderNumber}`}
                    className="inline-flex items-center gap-2 btn-maroon-solid px-6 py-3 rounded-2xl text-sm font-semibold"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Complete / Retry Payment</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Fulfillment Tracking Stepper */}
            {order.status !== 'PAYMENT_PENDING' && order.status !== 'PAYMENT_FAILED' && (
              <div className="bg-white rounded-3xl border border-rose-100 p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                  Order Fulfillment Timeline
                </p>
                {order.status === 'CANCELLED' || order.fulfillmentStatus === 'CANCELLED' ? (
                  <div className="flex items-center gap-2 text-xs font-bold text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
                    <XCircle className="w-4 h-4" />
                    <span>Order Cancelled — Stock restored & refund initiated if paid online.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {TIMELINE_STEPS.map((step, idx) => {
                      const currentIdx = Math.max(
                        0,
                        TIMELINE_STEPS.indexOf(
                          (order.fulfillmentStatus || 'CONFIRMED') as (typeof TIMELINE_STEPS)[number]
                        )
                      );
                      const done = idx <= currentIdx;
                      return (
                        <div key={step} className="text-center space-y-1.5">
                          <div
                            className={`h-2 rounded-full ${
                              done ? 'bg-[#881337]' : 'bg-rose-100'
                            }`}
                          />
                          <span
                            className={`block text-[10px] font-bold tracking-wider ${
                              done ? 'text-[#881337]' : 'text-slate-400'
                            }`}
                          >
                            {step}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Shipping & Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl border border-rose-100 p-6 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                  <MapPin className="w-4 h-4 text-[#881337]" />
                  <span>Shipping Address</span>
                </div>
                <p className="text-sm font-semibold text-slate-800">{order.shippingName}</p>
                <p className="text-xs text-slate-600">{order.addressLine1}</p>
                {order.addressLine2 && <p className="text-xs text-slate-600">{order.addressLine2}</p>}
                <p className="text-xs text-slate-600">
                  {order.city}, {order.state} — {order.postalCode}
                </p>
                <p className="text-xs text-slate-600">{order.country}</p>
                <p className="text-xs font-medium text-slate-700 pt-1">Phone: {order.shippingPhone}</p>
              </div>

              <div className="bg-white rounded-3xl border border-rose-100 p-6 space-y-2">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-2">
                  <CreditCard className="w-4 h-4 text-[#881337]" />
                  <span>Order & Payment Totals</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Subtotal</span>
                  <span>₹{Number(order.subtotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>White-Glove Delivery</span>
                  <span>{Number(order.shippingFee) === 0 ? 'FREE' : `₹${Number(order.shippingFee).toLocaleString('en-IN')}`}</span>
                </div>
                {Number(order.discountAmount || 0) > 0 && (
                  <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                    <span>Privé Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                    <span>-₹{Number(order.discountAmount).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-rose-100 flex justify-between font-bold text-base text-[#881337] font-serif">
                  <span>Total</span>
                  <span>₹{Number(order.totalAmount).toLocaleString('en-IN')}</span>
                </div>
                {order.paymentAttempts && order.paymentAttempts.length > 0 && (
                  <div className="pt-2 text-[11px] text-slate-500">
                    Latest Attempt: <strong>{order.paymentAttempts[0].provider}</strong> ({order.paymentAttempts[0].status})
                  </div>
                )}
              </div>
            </div>

            {/* Items List */}
            <div className="bg-white rounded-3xl border border-rose-100 p-6 space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Package className="w-4 h-4 text-[#881337]" />
                <span>Items in Order ({order.items.length})</span>
              </div>
              <div className="divide-y divide-rose-100">
                {order.items.map((item) => (
                  <div key={item.productId} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {item.firstImageUrl && (
                        <img
                          src={item.firstImageUrl}
                          alt={item.productName}
                          className="w-12 h-14 object-cover rounded-xl border border-rose-100"
                        />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{item.productName}</p>
                        <p className="text-xs text-slate-500">
                          ₹{Number(item.unitPrice).toLocaleString('en-IN')} × {item.quantity}
                        </p>
                        {item.customizationNote && (
                          <p className="text-[11px] text-[#881337] font-medium mt-0.5">
                            Tailoring Note: {item.customizationNote}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-sm font-bold text-slate-900">
                      ₹{Number(item.itemTotal).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <Link to="/orders" className="text-xs font-bold text-rose-900 hover:underline">
                View All My Orders
              </Link>
              <Link
                to="/customerhome"
                className="inline-flex items-center gap-2 btn-maroon-solid px-6 py-3 rounded-2xl text-xs font-semibold"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
