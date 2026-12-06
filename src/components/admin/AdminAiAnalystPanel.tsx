import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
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

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    if (match[1] !== undefined) {
      parts.push(
        <strong key={key++} className="font-bold text-slate-900">
          {match[1]}
        </strong>
      );
    } else if (match[2] !== undefined) {
      parts.push(
        <em key={key++} className="italic text-slate-600">
          {match[2]}
        </em>
      );
    }
    lastIdx = regex.lastIndex;
  }
  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }
  return parts;
}

function renderFormattedAiMessage(content: string): React.ReactNode {
  const lines = content.split(/\r?\n/);
  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('### ') || line.startsWith('## ')) {
          return (
            <p key={idx} className="font-bold text-slate-900 text-xs sm:text-sm pt-1">
              {renderInlineMarkdown(line.replace(/^#{2,3}\s+/, ''))}
            </p>
          );
        }

        if (line.startsWith('* ') || line.startsWith('- ') || line.startsWith('• ')) {
          const itemText = line.replace(/^[*•-]\s+/, '');
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#881337] mt-1.5 shrink-0" />
              <span className="flex-1 text-slate-700">{renderInlineMarkdown(itemText)}</span>
            </div>
          );
        }

        return (
          <p key={idx} className="text-slate-700">
            {renderInlineMarkdown(line)}
          </p>
        );
      })}
    </div>
  );
}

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
        'Namaste Admin! Ask me anything about live revenue, conversion rate, low-stock inventory, orders, coupons, cohorts, or support tickets.',
    },
  ]);
  const [metrics, setMetrics] = useState<AdminAiMetricsSnapshot | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isMaximized, setIsMaximized] = useState(false);
  const [showPrompts, setShowPrompts] = useState(true);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, isOpen, isMaximized]);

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
    setShowPrompts(false);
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
      const apiMsg =
        typeof err === 'object' && err !== null && 'message' in err && typeof (err as { message?: unknown }).message === 'string'
          ? (err as { message: string }).message
          : null;
      const msg = err instanceof Error ? err.message : apiMsg || 'Unable to reach Siya BI Analyst.';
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
        className="fixed bottom-5 right-4 sm:right-5 z-50 mb-[env(safe-area-inset-bottom)] inline-flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full bg-gradient-to-r from-[#881337] via-[#9f1239] to-[#6b0f2b] text-white shadow-2xl border border-amber-300/35 hover:brightness-110 transition-all cursor-pointer"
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
      className={`fixed bottom-5 right-4 sm:right-5 z-50 mb-[env(safe-area-inset-bottom)] flex flex-col rounded-3xl bg-white border border-rose-900/20 shadow-2xl overflow-hidden transition-all duration-200 ${
        isMaximized
          ? 'w-[calc(100vw-2rem)] sm:w-[50vw] h-[52vh] min-w-[320px] sm:min-w-[500px] min-h-[460px] max-w-[92vw] max-h-[85vh]'
          : 'w-[calc(100vw-2rem)] sm:w-[410px] h-[540px] max-h-[82vh]'
      }`}
      role="dialog"
      aria-modal="false"
      aria-label="Siya Admin BI Analyst"
    >
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-[#881337] via-[#9f1239] to-[#6b0f2b] text-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-2xl bg-amber-300/20 border border-amber-200/30 flex items-center justify-center text-amber-200 shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-serif font-bold tracking-tight flex items-center gap-1.5 truncate">
              Siya Admin BI Analyst
              <span className="text-[9px] font-sans font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-300/20 text-amber-100">
                Live DB
              </span>
            </h2>
            <p className="text-[10px] text-rose-100/85 truncate">
              Orders, stock, tickets, coupons &amp; cohorts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsMaximized((v) => !v)}
            aria-label={isMaximized ? 'Restore AI popup size' : 'Maximize AI popup to quarter page'}
            title={isMaximized ? 'Restore size' : 'Expand to 1/4 page'}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
          >
            {isMaximized ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Admin AI Analyst"
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Metric Badges */}
      {metrics && (
        <div className="px-4 py-2 bg-rose-50/70 border-b border-rose-100 flex flex-wrap gap-1.5 text-[10px] shrink-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-rose-200/70 font-semibold text-slate-800">
            <TrendingUp className="w-3 h-3 text-[#881337]" />
            Rev: {formatInr(metrics.revenue)} ({Number(metrics.conversionRatePct ?? 0).toFixed(1)}% conv)
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-amber-200 font-semibold text-amber-900">
            <AlertTriangle className="w-3 h-3 text-amber-600" />
            OOS: {metrics.outOfStockCount} | Low: {metrics.lowStockCount}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-rose-200/70 font-semibold text-slate-800">
            <Ticket className="w-3 h-3 text-[#881337]" />
            Open Tickets: {metrics.openTickets}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-rose-200/70 font-semibold text-slate-800">
            <Users className="w-3 h-3 text-[#881337]" />
            Users: {metrics.totalUsers} ({metrics.adminCount} admins)
          </span>
        </div>
      )}

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3 bg-slate-50/60">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#881337] text-white rounded-br-sm'
                  : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-sm shadow-xs'
              }`}
            >
              {m.role === 'assistant' && (
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[#881337] mb-1.5">
                  <Bot className="w-3 h-3" />
                  <span>Siya Analyst</span>
                  {m.mode && <span className="text-slate-400 font-medium">({m.mode})</span>}
                </div>
              )}
              {m.role === 'assistant' ? renderFormattedAiMessage(m.content) : m.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-white border border-slate-200 px-3.5 py-2 text-xs text-slate-500">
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

      {/* Collapsible Compact Quick Prompts */}
      <div className="px-3 py-1.5 border-t border-slate-100 bg-white shrink-0">
        <div className="flex items-center justify-between mb-1">
          <button
            type="button"
            onClick={() => setShowPrompts((v) => !v)}
            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#881337] hover:underline cursor-pointer"
          >
            <span>Quick Prompts</span>
            {showPrompts ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          </button>
        </div>

        {showPrompts && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {STARTER_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => void sendPrompt(prompt)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-[11px] font-semibold text-[#881337] border border-rose-200/60 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-slate-200 bg-white flex gap-2 shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about revenue, stock alerts, orders, or growth ideas..."
          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#881337]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send Admin AI Query"
          className="px-3.5 py-2 rounded-xl btn-maroon-solid text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
};
