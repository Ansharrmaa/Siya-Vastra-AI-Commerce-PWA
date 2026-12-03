import React, { useMemo, useState } from 'react';
import { RefreshCw, Search, Truck, X } from 'lucide-react';
import { FulfillmentStatus, OrderDTO } from '@/types/payment';

interface AdminOrdersTabProps {
  orders: OrderDTO[];
  ordersLoading: boolean;
  updatingOrderNum: string | null;
  inlineNotice: string | null;
  onDismissNotice: () => void;
  onRefreshOrders: () => void;
  onUpdateFulfillment: (orderNumber: string, status: FulfillmentStatus) => void;
}

const formatCurrency = (val: number | string | undefined) =>
  `₹${Number(val ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const PAGE_SIZE = 10;

export const AdminOrdersTab: React.FC<AdminOrdersTabProps> = ({
  orders,
  ordersLoading,
  updatingOrderNum,
  inlineNotice,
  onDismissNotice,
  onRefreshOrders,
  onUpdateFulfillment,
}) => {
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<'ALL' | FulfillmentStatus>('ALL');
  const [page, setPage] = useState(1);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      const effectiveStage: FulfillmentStatus =
        ord.fulfillmentStatus || (ord.status === 'CANCELLED' ? 'CANCELLED' : 'CONFIRMED');
      if (stageFilter !== 'ALL' && effectiveStage !== stageFilter) return false;
      if (q) {
        const hay = `${ord.orderNumber} ${ord.shippingName || ''} ${ord.city || ''} ${ord.postalCode || ''} ${ord.status}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, search, stageFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedOrders = filteredOrders.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <section className="glass-surface-elevated rounded-3xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
            <Truck className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-lg font-serif font-bold text-slate-900">
              Orders & Fulfillment Workspace
            </h2>
            <p className="text-xs text-slate-500">
              Filter by dispatch stage, inspect patronage details, and advance orders Confirmed → Delivered
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefreshOrders}
          disabled={ordersLoading}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${ordersLoading ? 'animate-spin' : ''}`} />
          <span>Refresh Orders</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl bg-[#faf8f6] border border-rose-100 p-3.5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-rose-900/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search order #, patron name, city, PIN..."
              aria-label="Search orders"
              className="w-full pl-9 pr-8 py-2 rounded-xl border border-rose-200/80 bg-white text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                aria-label="Clear order search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <span className="text-[11px] font-semibold text-slate-500">
            Showing <strong className="text-slate-900">{filteredOrders.length}</strong> of{' '}
            {orders.length} orders
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStageFilter(st);
                setPage(1);
              }}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                stageFilter === st
                  ? 'bg-[#881337] text-white'
                  : 'bg-white border border-rose-200 text-slate-600 hover:bg-rose-50 hover:text-[#881337]'
              }`}
            >
              {st === 'ALL' ? 'All Stages' : st}
            </button>
          ))}
        </div>
      </div>

      {inlineNotice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center justify-between">
          <span>{inlineNotice}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {pagedOrders.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-semibold text-slate-500">
          No orders match your filter criteria.
        </div>
      ) : (
        <div className="overflow-x-auto border border-rose-100 rounded-2xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-rose-50/70 border-b border-rose-100 text-[10px] uppercase tracking-wider text-slate-600">
              <tr>
                <th className="py-3 px-4 font-bold">Order & Date</th>
                <th className="py-3 px-3 font-bold">Customer & Destination</th>
                <th className="py-3 px-3 font-bold text-right">Amount</th>
                <th className="py-3 px-3 font-bold text-center">Stage</th>
                <th className="py-3 px-4 font-bold text-right">Update Fulfillment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rose-100/70 bg-white">
              {pagedOrders.map((ord) => {
                const stage: FulfillmentStatus =
                  ord.fulfillmentStatus ||
                  (ord.status === 'CANCELLED' ? 'CANCELLED' : 'CONFIRMED');
                const isCancelled = stage === 'CANCELLED' || ord.status === 'CANCELLED';
                const stages: FulfillmentStatus[] = ['CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];
                return (
                  <tr key={ord.orderNumber} className="hover:bg-rose-50/20">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-bold text-slate-900 block">#{ord.orderNumber}</span>
                      <span className="text-[10px] text-slate-400">
                        {ord.items?.length || 0} item(s) · {ord.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">
                      <span className="font-semibold text-slate-800 block">
                        {ord.shippingName || 'Patron'}
                      </span>
                      <span className="text-[11px] text-slate-500">
                        {ord.city || 'India'} ({ord.postalCode || 'N/A'})
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-[#881337] whitespace-nowrap">
                      {formatCurrency(ord.totalAmount)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          isCancelled
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        }`}
                      >
                        {stage}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {isCancelled ? (
                        <span className="text-[11px] font-semibold text-slate-400">Cancelled</span>
                      ) : (
                        <div className="inline-flex flex-wrap justify-end gap-1">
                          {stages.map((targetStage) => {
                            const active = stage === targetStage;
                            const busy = updatingOrderNum === ord.orderNumber;
                            return (
                              <button
                                key={`${ord.orderNumber}-${targetStage}`}
                                type="button"
                                disabled={active || busy}
                                onClick={() => onUpdateFulfillment(ord.orderNumber, targetStage)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                                  active
                                    ? 'bg-[#881337] text-white cursor-default'
                                    : 'bg-white border border-rose-200 text-slate-700 hover:bg-rose-50 hover:text-[#881337] cursor-pointer'
                                } disabled:opacity-65`}
                              >
                                {targetStage}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1 text-xs">
          <span className="text-slate-500">
            Page <strong>{safePage}</strong> of {totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-xl border border-rose-200 bg-white font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-xl border border-rose-200 bg-white font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
