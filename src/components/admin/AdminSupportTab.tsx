import React, { useMemo, useState } from 'react';
import { LifeBuoy, RefreshCw } from 'lucide-react';
import { SupportTicketDTO, TicketStatus } from '@/services/supportService';

interface AdminSupportTabProps {
  tickets: SupportTicketDTO[];
  ticketReplyDrafts: Record<string, string>;
  ticketStatusDrafts: Record<string, TicketStatus>;
  replyingTicketNum: string | null;
  supportNotice: string | null;
  onDismissNotice: () => void;
  onRefreshTickets: () => void;
  onChangeReplyDraft: (ticketNumber: string, value: string) => void;
  onChangeStatusDraft: (ticketNumber: string, status: TicketStatus) => void;
  onSendReply: (ticketNumber: string) => void;
}

export const AdminSupportTab: React.FC<AdminSupportTabProps> = ({
  tickets,
  ticketReplyDrafts,
  ticketStatusDrafts,
  replyingTicketNum,
  supportNotice,
  onDismissNotice,
  onRefreshTickets,
  onChangeReplyDraft,
  onChangeStatusDraft,
  onSendReply,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | TicketStatus>('ALL');

  const filteredTickets = useMemo(() => {
    if (statusFilter === 'ALL') return tickets;
    return tickets.filter((t) => t.status === statusFilter);
  }, [tickets, statusFilter]);

  return (
    <section className="glass-surface-elevated rounded-3xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
            <LifeBuoy className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-lg font-serif font-bold text-slate-900">
              Customer Concierge & Support Workspace
            </h2>
            <p className="text-xs text-slate-500">
              Filter by resolution status and respond directly to patron tailoring, dispatch, and payment inquiries
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRefreshTickets}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-xs font-bold text-[#881337] hover:bg-rose-50 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Tickets</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {(['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
              statusFilter === st
                ? 'bg-[#881337] text-white'
                : 'bg-white border border-rose-200 text-slate-600 hover:bg-rose-50 hover:text-[#881337]'
            }`}
          >
            {st === 'ALL' ? `All Tickets (${tickets.length})` : st}
          </button>
        ))}
      </div>

      {supportNotice && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-900 flex items-center justify-between">
          <span>{supportNotice}</span>
          <button
            type="button"
            onClick={onDismissNotice}
            className="text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {filteredTickets.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs font-semibold text-slate-500">
          No support tickets in this status.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTickets.map((t) => {
            const busy = replyingTicketNum === t.ticketNumber;
            return (
              <div
                key={t.ticketNumber}
                className="p-4 rounded-2xl border border-rose-100 bg-[#faf8f6] space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{t.ticketNumber}</span>
                      {t.orderNumber && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-rose-100 text-slate-600">
                          Order #{t.orderNumber}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400">
                        {t.customerName} ({t.customerEmail})
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">{t.subject}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{t.message}</p>
                  </div>

                  <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border bg-white text-[#881337] border-rose-200">
                    {t.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-100/80">
                  <input
                    type="text"
                    placeholder="Write official concierge response..."
                    value={ticketReplyDrafts[t.ticketNumber] ?? ''}
                    onChange={(e) => onChangeReplyDraft(t.ticketNumber, e.target.value)}
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white focus:outline-none focus:border-[#881337]"
                  />
                  <select
                    value={ticketStatusDrafts[t.ticketNumber] ?? 'RESOLVED'}
                    onChange={(e) => onChangeStatusDraft(t.ticketNumber, e.target.value as TicketStatus)}
                    className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onSendReply(t.ticketNumber)}
                    className="px-4 py-2 rounded-xl btn-maroon-solid text-xs font-bold uppercase cursor-pointer disabled:opacity-60"
                  >
                    {busy ? 'Sending...' : 'Send Reply'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
