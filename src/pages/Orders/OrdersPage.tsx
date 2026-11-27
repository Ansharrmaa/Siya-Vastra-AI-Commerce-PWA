import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight, RefreshCw } from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { paymentService } from '@/services/paymentService';
import { OrderDTO } from '@/types/payment';

export const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentService
      .getOrders()
      .then(setOrders)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f6]">
      <AppHeader />

      <main className="flex-1 py-10 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif font-extrabold text-slate-900">
              My <span className="text-[#881337]">Orders</span>
            </h1>
            <p className="text-xs text-slate-500 mt-1">Track your heirloom acquisitions & payment attempts</p>
          </div>
          <Link
            to="/customerhome"
            className="text-xs font-bold text-rose-900 hover:underline inline-flex items-center gap-1"
          >
            <span>Shop Collection</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-32 bg-white rounded-3xl border border-rose-100 animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl border border-rose-100 p-12 text-center space-y-4">
            <Package className="w-10 h-10 text-rose-300 mx-auto" />
            <h2 className="text-xl font-serif font-bold text-slate-900">No Orders Yet</h2>
            <p className="text-sm text-slate-500">Explore our handcrafted sarees and couture ensembles.</p>
            <Link
              to="/customerhome"
              className="btn-maroon-solid px-6 py-3 rounded-2xl text-sm font-semibold inline-block"
            >
              Explore Storefront
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const canRetry = order.status === 'PAYMENT_PENDING' || order.status === 'PAYMENT_FAILED';
              return (
                <div
                  key={order.orderNumber}
                  className="bg-white rounded-3xl border border-rose-100 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-sm font-bold text-slate-900">{order.orderNumber}</span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          order.status === 'PAID' || order.status === 'CONFIRMED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : canRetry
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {order.items.length} {order.items.length === 1 ? 'item' : 'items'} • Delivered to{' '}
                      {order.city}, {order.state}
                    </p>
                    <p className="text-base font-bold font-serif text-[#881337]">
                      ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    {canRetry && (
                      <Link
                        to={`/checkout?retryOrder=${order.orderNumber}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-100 text-amber-900 text-xs font-bold hover:bg-amber-200 transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retry Payment</span>
                      </Link>
                    )}
                    <Link
                      to={`/order-confirmation/${order.orderNumber}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-xs font-bold text-[#881337] hover:bg-rose-50 transition-colors"
                    >
                      <span>View Receipt</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
