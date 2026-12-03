import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  ArrowRight,
  Calendar,
  Sparkles,
  CheckCircle2,
  Truck,
  FileDown,
  XCircle,
  Box,
  LifeBuoy,
  Star,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { paymentService } from '@/services/paymentService';
import { ApiError } from '@/types/auth';
import { FulfillmentStatus, OrderDTO } from '@/types/payment';

const FULFILLMENT_STEPS: { key: FulfillmentStatus; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'CONFIRMED', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'PACKED', label: 'Packed', icon: Box },
  { key: 'SHIPPED', label: 'Shipped', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: Package },
];

const STAGE_INDEX: Record<FulfillmentStatus, number> = {
  CONFIRMED: 0,
  PACKED: 1,
  SHIPPED: 2,
  DELIVERED: 3,
  CANCELLED: -1,
};

const formatCurrency = (value: number | string | undefined) => {
  const num = Number(value ?? 0);
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatDate = (isoString?: string) => {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
};

export const OrdersPage: React.FC = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState<string>('');
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [downloadingOrder, setDownloadingOrder] = useState<string | null>(null);
  const [confirmCancelOrder, setConfirmCancelOrder] = useState<string | null>(null);
  const [cancellingOrder, setCancellingOrder] = useState<string | null>(null);

  const handleDownloadInvoice = async (orderNumber: string) => {
    setActionNotice(null);
    setActionError(null);
    setDownloadingOrder(orderNumber);
    try {
      await paymentService.downloadInvoicePdf(orderNumber);
      setActionNotice(`GST Tax Invoice downloaded for ${orderNumber}.`);
    } catch (err) {
      const apiErr = err as ApiError;
      setActionError(apiErr.message || `Could not download invoice for ${orderNumber}.`);
    } finally {
      setDownloadingOrder(null);
    }
  };

  const handleCancelOrder = async (orderNumber: string) => {
    setActionNotice(null);
    setActionError(null);
    setCancellingOrder(orderNumber);
    try {
      const updated = await paymentService.cancelOrder(orderNumber);
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? updated : o))
      );
      setConfirmCancelOrder(null);
      setActionNotice(`Order ${orderNumber} has been cancelled and inventory restored.`);
    } catch (err) {
      const apiErr = err as ApiError;
      setActionError(apiErr.message || `Could not cancel order ${orderNumber}.`);
    } finally {
      setCancellingOrder(null);
    }
  };

  useEffect(() => {
    paymentService
      .getOrders()
      .then((res) => {
        setUsername(res.username || '');
        setOrders(res.orders || []);
      })
      .catch((err) => {
        const apiErr = err as ApiError;
        if (apiErr.status === 401) {
          navigate('/login');
          return;
        }
        setError(apiErr.message || 'Unable to load orders.');
      })
      .finally(() => setLoading(false));
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f6] selection:bg-maroon-800 selection:text-white">
      {/* Shared App Header */}
      <AppHeader />

      {/* Main Content */}
      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#881337] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{username ? `${username}'s Acquisitions` : 'Order History'}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-slate-900">
              My <span className="text-[#881337]">Orders</span>
            </h1>
          </div>
          <Link
            to="/customerhome"
            className="text-xs font-bold text-rose-900 hover:text-rose-950 inline-flex items-center gap-1.5 transition-colors"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {actionNotice && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-medium text-emerald-900 flex items-center justify-between gap-4">
            <span>{actionNotice}</span>
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="text-xs font-bold text-emerald-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {actionError && (
          <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-sm font-medium text-red-900 flex items-center justify-between gap-4">
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-xs font-bold text-red-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-6">
            {[1, 2].map((n) => (
              <div key={n} className="h-52 bg-white rounded-3xl border border-rose-100 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center text-red-900">
            <p className="text-sm font-semibold">{error}</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-rose-100 p-12 text-center shadow-sm space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-50 text-[#881337] mx-auto flex items-center justify-center">
              <Package className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-900">
              You have not placed any orders yet
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Discover our curated collection of Banarasi weaves, Kanjeevaram silks, and bridal couture.
            </p>
            <div className="pt-2">
              <Link
                to="/customerhome"
                className="btn-maroon-solid px-7 py-3.5 rounded-2xl text-sm font-semibold inline-flex items-center gap-2 shadow-md shadow-rose-950/20"
              >
                <span>Start Shopping</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => (
              <article
                key={order.orderNumber || order.id}
                className="bg-white rounded-3xl border border-rose-100 shadow-sm overflow-hidden"
              >
                {/* Order Header Card */}
                <div className="px-6 py-5 bg-rose-50/40 border-b border-rose-100 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-6">
                    <div>
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">
                        Order ID
                      </span>
                      <span className="text-sm font-bold text-slate-900">
                        #{order.orderNumber || order.id}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">
                        Order Date
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                        <Calendar className="w-3.5 h-3.5 text-rose-800" />
                        {formatDate(order.date || order.createdAt)}
                      </span>
                    </div>

                    <div>
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">
                        Status
                      </span>
                      <span
                        className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                          order.status === 'CANCELLED'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">
                      Order Total
                    </span>
                    <span className="text-xl font-bold font-serif text-[#881337]">
                      {formatCurrency(order.totalAmount)}
                    </span>
                    {Number(order.discountAmount || 0) > 0 && (
                      <span className="block text-[10px] font-semibold text-emerald-700">
                        Saved {formatCurrency(order.discountAmount)} ({order.couponCode || 'PROMO'})
                      </span>
                    )}
                  </div>
                </div>

                {/* Order Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-rose-100/80 text-[11px] uppercase tracking-wider text-slate-500 bg-white">
                        <th className="py-3.5 px-6 font-bold">Product</th>
                        <th className="py-3.5 px-4 font-bold">Description</th>
                        <th className="py-3.5 px-4 font-bold text-center">Qty</th>
                        <th className="py-3.5 px-4 font-bold text-right">Unit Price</th>
                        <th className="py-3.5 px-6 font-bold text-right">Line Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-rose-100/60 text-sm">
                      {order.items.map((item, idx) => (
                        <tr key={`${order.orderNumber}-${item.productId}-${idx}`} className="hover:bg-rose-50/20">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3.5 min-w-[200px]">
                              {item.firstImageUrl ? (
                                <img
                                  src={item.firstImageUrl}
                                  alt={item.productName}
                                  className="w-12 h-14 object-cover rounded-xl border border-rose-100 flex-shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-14 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center flex-shrink-0">
                                  <Package className="w-5 h-5 text-rose-300" />
                                </div>
                              )}
                              <div className="space-y-1">
                                <span className="font-semibold text-slate-900 block">{item.productName}</span>
                                {order.status === 'SUCCESS' && (
                                  <Link
                                    to={`/products/${item.productId}#patron-reviews`}
                                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#881337] hover:underline"
                                  >
                                    <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                                    <span>Rate & Review</span>
                                  </Link>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-xs text-slate-500 max-w-xs">
                            <p className="line-clamp-2">{item.description || 'Handcrafted Siya Vastra piece'}</p>
                            {item.customizationNote && (
                              <p className="text-[11px] text-[#881337] font-semibold mt-1">
                                Tailoring: {item.customizationNote}
                              </p>
                            )}
                          </td>
                          <td className="py-4 px-4 text-center font-semibold text-slate-800">
                            {item.quantity}
                          </td>
                          <td className="py-4 px-4 text-right font-medium text-slate-700 whitespace-nowrap">
                            {formatCurrency(item.unitPrice)}
                          </td>
                          <td className="py-4 px-6 text-right font-bold text-[#881337] whitespace-nowrap">
                            {formatCurrency(item.lineTotal ?? item.itemTotal)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Fulfillment Timeline & Self-Service Actions */}
                {(() => {
                  const fulfillment: FulfillmentStatus =
                    order.fulfillmentStatus ||
                    (order.status === 'CANCELLED' ? 'CANCELLED' : 'CONFIRMED');
                  const currentStage = STAGE_INDEX[fulfillment] ?? 0;
                  const canCancel =
                    order.cancellable ??
                    (fulfillment === 'CONFIRMED' || fulfillment === 'PACKED');

                  return (
                    <div className="px-6 py-4 bg-rose-50/20 border-t border-rose-100/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {fulfillment === 'CANCELLED' ? (
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2">
                          <XCircle className="w-4 h-4 flex-shrink-0" />
                          <span>
                            Order Cancelled
                            {order.cancelledAt ? ` on ${formatDate(order.cancelledAt)}` : ''}
                          </span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto py-1">
                          {FULFILLMENT_STEPS.map((step, stepIdx) => {
                            const StepIcon = step.icon;
                            const isDone = stepIdx <= currentStage;
                            const isCurrent = stepIdx === currentStage;
                            return (
                              <React.Fragment key={step.key}>
                                <div className="flex items-center gap-1.5 flex-shrink-0">
                                  <span
                                    className={`w-7 h-7 rounded-full flex items-center justify-center border transition-colors ${
                                      isDone
                                        ? 'bg-[#881337] border-[#881337] text-white'
                                        : 'bg-white border-rose-200 text-slate-400'
                                    } ${isCurrent ? 'ring-2 ring-rose-200' : ''}`}
                                  >
                                    <StepIcon className="w-3.5 h-3.5" />
                                  </span>
                                  <span
                                    className={`text-xs font-semibold ${
                                      isDone ? 'text-slate-900' : 'text-slate-400'
                                    }`}
                                  >
                                    {step.label}
                                  </span>
                                </div>
                                {stepIdx < FULFILLMENT_STEPS.length - 1 && (
                                  <div
                                    className={`h-0.5 w-5 sm:w-8 flex-shrink-0 rounded-full ${
                                      stepIdx < currentStage ? 'bg-[#881337]' : 'bg-rose-200'
                                    }`}
                                  />
                                )}
                              </React.Fragment>
                            );
                          })}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                          to={`/support?order=${encodeURIComponent(order.orderNumber)}`}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-rose-200 bg-white text-slate-700 hover:bg-rose-50 hover:text-[#881337] transition-colors"
                        >
                          <LifeBuoy className="w-3.5 h-3.5" />
                          <span>Need Help?</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDownloadInvoice(order.orderNumber)}
                          disabled={downloadingOrder === order.orderNumber}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-rose-200 bg-white text-[#881337] hover:bg-rose-50 transition-colors disabled:opacity-60"
                        >
                          <FileDown className="w-3.5 h-3.5" />
                          <span>
                            {downloadingOrder === order.orderNumber
                              ? 'Preparing PDF...'
                              : 'Download GST Invoice (PDF)'}
                          </span>
                        </button>

                        {canCancel && (
                          confirmCancelOrder === order.orderNumber ? (
                            <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-xl px-2.5 py-1.5">
                              <span className="text-[11px] font-semibold text-red-800 mr-1">
                                Cancel order?
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCancelOrder(order.orderNumber)}
                                disabled={cancellingOrder === order.orderNumber}
                                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold hover:bg-red-700 disabled:opacity-60"
                              >
                                {cancellingOrder === order.orderNumber ? 'Cancelling...' : 'Confirm Cancel'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmCancelOrder(null)}
                                className="px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-600 hover:bg-white"
                              >
                                Keep
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmCancelOrder(order.orderNumber)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-red-200 bg-white text-red-700 hover:bg-red-50 transition-colors"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Cancel Order</span>
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  );
                })()}
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Shared Luxury Footer */}
      <footer className="bg-slate-900 text-slate-400 text-xs py-12 px-4 sm:px-6 lg:px-8 border-t border-rose-900/20 mt-16">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 Siya Vastra Couture. All rights reserved. Handcrafted with reverence in India.</p>
          <div className="flex gap-6 text-slate-400">
            <Link to="/customerhome" className="hover:text-white transition-colors">Catalog</Link>
            <Link to="/cart" className="hover:text-white transition-colors">Shopping Bag</Link>
            <Link to="/orders" className="hover:text-white transition-colors">Orders</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
