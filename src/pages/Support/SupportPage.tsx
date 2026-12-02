import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  LifeBuoy,
  Send,
  Sparkles,
  CheckCircle2,
  Clock,
  MessageSquare,
  ArrowLeft,
} from 'lucide-react';
import { AppHeader } from '@/components/layout/AppHeader';
import { supportService, SupportTicketDTO } from '@/services/supportService';
import { ApiError } from '@/types/auth';

const formatDate = (iso?: string | null) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const statusBadgeClass = (status: SupportTicketDTO['status']) => {
  if (status === 'RESOLVED') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (status === 'IN_PROGRESS') return 'bg-amber-50 text-amber-800 border-amber-200';
  return 'bg-rose-50 text-[#881337] border-rose-200';
};

export const SupportPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialOrder = searchParams.get('order') || '';

  const [tickets, setTickets] = useState<SupportTicketDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [category, setCategory] = useState(initialOrder ? 'DELIVERY_DELAY' : 'GENERAL');
  const [subject, setSubject] = useState(
    initialOrder ? `Concierge assistance for Order ${initialOrder}` : ''
  );
  const [message, setMessage] = useState('');

  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadTickets = async () => {
    setLoading(true);
    try {
      setTickets(await supportService.getMyTickets());
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Unable to load support tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    setSubmitting(true);
    try {
      const created = await supportService.createTicket({
        orderNumber: orderNumber.trim() || undefined,
        category,
        subject: subject.trim(),
        message: message.trim(),
      });
      setTickets((prev) => [created, ...prev]);
      setSubject('');
      setMessage('');
      setOrderNumber('');
      setNotice(`Concierge ticket ${created.ticketNumber} submitted. Our team will respond shortly.`);
    } catch (err) {
      const apiErr = err as ApiError;
      setError(apiErr.message || 'Could not submit concierge request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f6] selection:bg-maroon-800 selection:text-white">
      <AppHeader />

      <main className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#881337] mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Siya Vastra Couture Concierge</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-serif font-extrabold text-slate-900">
              Customer <span className="text-[#881337]">Support</span>
            </h1>
          </div>

          <Link
            to="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#881337] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Orders</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Raise Ticket Form */}
          <section className="lg:col-span-5 bg-white rounded-3xl border border-rose-100 shadow-sm p-6 space-y-5">
            <div className="flex items-center gap-2.5 border-b border-rose-100 pb-3.5">
              <div className="w-9 h-9 rounded-xl bg-rose-50 text-[#881337] flex items-center justify-center">
                <LifeBuoy className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-slate-900">Raise a Concierge Ticket</h2>
                <p className="text-[11px] text-slate-500">Order queries, tailoring notes, or payment help</p>
              </div>
            </div>

            {notice && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{notice}</span>
              </div>
            )}

            {error && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-semibold text-red-900">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Inquiry Type</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#881337]"
                >
                  <option value="DELIVERY_DELAY">Delivery & Shipment Update</option>
                  <option value="PAYMENT_ASSISTANCE">Payment / Refund Assistance</option>
                  <option value="TAILORING_QUERY">Blouse Stitching & Customization</option>
                  <option value="RETURN_REQUEST">Exchange or Return Request</option>
                  <option value="GENERAL">General Couture Concierge</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Order # (Optional)</label>
                <input
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. ORD-582CC78C"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Briefly summarize your request"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message *</label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details so our concierge can resolve it quickly..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#881337]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full btn-maroon-solid py-3 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting Ticket...' : 'Submit Concierge Ticket'}</span>
              </button>
            </form>
          </section>

          {/* My Tickets History & Replies */}
          <section className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-serif font-bold text-slate-900">Your Support Tickets</h2>
              <span className="text-xs font-semibold text-slate-500">
                {tickets.length} Ticket{tickets.length === 1 ? '' : 's'}
              </span>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div key={n} className="h-32 bg-white rounded-3xl border border-rose-100 animate-pulse" />
                ))}
              </div>
            ) : tickets.length === 0 ? (
              <div className="bg-white rounded-3xl border border-rose-100 p-10 text-center space-y-3">
                <MessageSquare className="w-8 h-8 text-rose-300 mx-auto" />
                <p className="text-sm font-semibold text-slate-700">No support requests yet</p>
                <p className="text-xs text-slate-500">
                  Have a question about delivery timing, Razorpay checkout, or tailoring? Raise a ticket on the left.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {tickets.map((t) => (
                  <article
                    key={t.ticketNumber}
                    className="bg-white rounded-3xl border border-rose-100 shadow-sm p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">{t.ticketNumber}</span>
                          {t.orderNumber && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              Order #{t.orderNumber}
                            </span>
                          )}
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            {t.category.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <h3 className="text-base font-serif font-bold text-slate-900 mt-1">{t.subject}</h3>
                      </div>

                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${statusBadgeClass(
                          t.status
                        )}`}
                      >
                        {t.status}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">{t.message}</p>

                    {t.adminReply && (
                      <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-200/80 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#881337]">
                          <span>Siya Vastra Concierge Reply</span>
                          {t.repliedAt && (
                            <span className="font-normal text-slate-500">{formatDate(t.repliedAt)}</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-800">{t.adminReply}</p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-rose-100/70 flex items-center gap-1.5 text-[11px] text-slate-400">
                      <Clock className="w-3 h-3" />
                      <span>Submitted {formatDate(t.createdAt)}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
