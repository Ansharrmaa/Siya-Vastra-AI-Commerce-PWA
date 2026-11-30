import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, ArrowRight, Calendar, Sparkles } from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { paymentService } from '@/services/paymentService';
import { ApiError } from '@/types/auth';
import { OrderDTO } from '@/types/payment';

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
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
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
                              <span className="font-semibold text-slate-900">{item.productName}</span>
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
