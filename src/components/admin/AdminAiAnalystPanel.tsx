import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Send,
  Sparkles,
  Ticket,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { adminService } from '@/services/adminService';
import { AdminAiMetricsSnapshot, AdminAiTurn } from '@/types/admin';

interface AdminAiAnalystPanelProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

interface ChatMessage extends AdminAiTurn {
  id: string;
  mode?: string;
}

const STARTER_PROMPTS = [
  "Summarize today's revenue, AOV & conversion",
  'Which products are out of stock or low stock?',
  'How many open support tickets need attention?',
  'Give 3 smart actions to boost sales this week',
];

const formatInr = (val: number | string | undefined) =>
  `₹${Number(val ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const AdminAiAnalystPanel: React.FC<AdminAiAnalystPanelProps> = ({
  isOpen,
  onOpen,
  onClose,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Namaste Admin! Ask me anything about live revenue, conversion rate, low-stock inventory, orders, coupons, or support tickets.',
    },
  ]);
  const [metrics, setMetrics] = useState<AdminAiMetricsSnapshot | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen]);

  const sendPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const historyForApi: AdminAiTurn[] = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await adminService.askAdminAi(trimmed, historyForApi);
      setMetrics(res.metrics ?? null);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          mode: res.mode,
        },
      ]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Siya BI Analyst.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendPrompt(input);
  };

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label="Open Siya Admin AI Analyst"
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full bg-gradient-to-r from-[#881337] via-[#9f1239] to-[#6b0f2b] text-white shadow-2xl border border-amber-300/35 hover:brightness-110 transition-all cursor-pointer"
      >
        <span className="w-8 h-8 rounded-full bg-amber-300/20 border border-amber-200/40 flex items-center justify-center text-amber-200">
          <Sparkles className="w-4 h-4" />
        </span>
        <span className="text-left leading-tight">
          <span className="block text-xs font-bold tracking-wide text-amber-100">Siya Admin AI</span>
          <span className="block text-[10px] text-rose-100/80">Ask live store data</span>
        </span>
      </button>
    );
  }

  return (
    <div
      className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2rem)] sm:w-[410px] h-[560px] max-h-[82vh] flex flex-col rounded-3xl bg-white border border-rose-900/20 shadow-2xl overflow-hidden"
      role="dialog"
      aria-modal="false"
      aria-label="Siya Admin BI Analyst"
    >
      {/* Header */}
      <div className="px-4 py-3.5 bg-gradient-to-r from-[#881337] via-[#9f1239] to-[#6b0f2b] text-white flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-2xl bg-amber-300/20 border border-amber-200/30 flex items-center justify-center text-amber-200">
            <Sparkles className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm font-serif font-bold tracking-tight flex items-center gap-1.5">
              Siya Admin BI Analyst
              <span className="text-[9px] font-sans font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-300/20 text-amber-100">
                Live DB
              </span>
            </h2>
            <p className="text-[10px] text-rose-100/85">
              Orders, stock, tickets, coupons &amp; cohorts
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Admin AI Analyst"
          className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

        {/* Live Metric Badges (populated on first response) */}
        {metrics && (
          <div className="px-5 py-2.5 bg-rose-50/70 border-b border-rose-100 flex flex-wrap gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-rose-200/70 font-semibold text-slate-800">
              <TrendingUp className="w-3 h-3 text-[#881337]" />
              Rev: {formatInr(metrics.revenue)} ({Number(metrics.conversionRatePct ?? 0).toFixed(1)}% conv)
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-amber-200 font-semibold text-amber-900">
              <AlertTriangle className="w-3 h-3 text-amber-600" />
              OOS: {metrics.outOfStockCount} | Low: {metrics.lowStockCount}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-rose-200/70 font-semibold text-slate-800">
              <Ticket className="w-3 h-3 text-[#881337]" />
              Open Tickets: {metrics.openTickets}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-rose-200/70 font-semibold text-slate-800">
              <Users className="w-3 h-3 text-[#881337]" />
              Users: {metrics.totalUsers} ({metrics.adminCount} admins)
            </span>
          </div>
        )}

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-slate-50/60">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-[#881337] text-white rounded-br-sm'
                    : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm shadow-xs'
                }`}
              >
                {m.role === 'assistant' && (
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#881337] mb-1">
                    <Bot className="w-3 h-3" />
                    <span>Siya Analyst</span>
                    {m.mode && <span className="text-slate-400 font-medium">({m.mode})</span>}
                  </div>
                )}
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm bg-white border border-slate-200 px-4 py-2.5 text-xs text-slate-500">
                Analyzing live store metrics...
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-900">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Starter Quick Prompts */}
        <div className="px-5 py-2 border-t border-slate-100 bg-white flex flex-wrap gap-1.5">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => void sendPrompt(prompt)}
              className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-[11px] font-semibold text-[#881337] border border-rose-200/60 transition-colors cursor-pointer disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-3 sm:p-4 border-t border-slate-200 bg-white flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about revenue, stock alerts, orders, or growth ideas..."
            className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-[#881337]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send Admin AI Query"
            className="px-4 py-2.5 rounded-xl btn-maroon-solid text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask</span>
          </button>
        </form>
    </div>
  );
};
