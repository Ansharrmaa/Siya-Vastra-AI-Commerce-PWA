import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ChatRecommendedProduct, ChatTurn, chatService } from '@/services/chatService';
import { renderFormattedAiMessage } from '@/components/common/aiMarkdown';

interface UiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  products?: ChatRecommendedProduct[];
  sources?: string[];
  mode?: string;
}

const STARTER_PROMPTS = [
  'Bridal sarees under ₹30,000',
  "Men's wedding Sherwanis",
  'Silk care & custom tailoring',
  'Shipping & 7-day returns',
  'Active Privé promo codes',
];

const SOURCE_LABELS: Record<string, string> = {
  'catalog-db': 'Live Catalog',
  'orders-db': 'Order Status',
  'coupons-db': 'Privé Offers',
  'shipping-and-returns': 'Shipping Guide',
  'silk-care-guide': 'Silk Care',
  'bespoke-tailoring': 'Tailoring',
  'about-siya-vastra': 'Atelier Heritage',
};

const HIDDEN_PATH_PREFIXES = [
  '/admin',
  '/login',
  '/register',
  '/forgot-password',
  '/verify-otp',
  '/reset-password',
];

/** Bespoke Royal Lotus & Crest monogram icon for Siya AI Stylist. */
const SiyaAvatarIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="16" cy="16" r="14.5" stroke="url(#siyaGold)" strokeWidth="1.5" />
    <path
      d="M16 5.5C17.8 9.2 21.3 11.4 25 12.2C21.3 13.7 18.8 16.4 17.7 20.5C16.9 17.5 15.1 15.2 12 13.7C14.3 11.9 15.4 9.1 16 5.5Z"
      fill="url(#siyaGold)"
      fillOpacity="0.92"
    />
    <path
      d="M11.6 19.6C11.6 17.9 13.2 17.2 15.2 17.8C16.8 18.3 18.5 18.5 19.3 19.9C20.2 21.5 18.9 23.8 16.1 24.4C13.6 24.9 11.4 23.6 11 21.7"
      stroke="#FFF7ED"
      strokeWidth="1.7"
      strokeLinecap="round"
    />
    <circle cx="24.2" cy="8.2" r="1.6" fill="#FDE68A" />
    <defs>
      <linearGradient id="siyaGold" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FDE68A" />
        <stop offset="0.55" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#FDE68A" />
      </linearGradient>
    </defs>
  </svg>
);

export const ConciergeChatWidget: React.FC = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [statusLabel, setStatusLabel] = useState('Couture AI Stylist');
  const [isAiLive, setIsAiLive] = useState(true);
  const [messages, setMessages] = useState<UiMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Namaste! I am Siya, your personal couture stylist at Siya Vastra. Ask me for sarees or sherwanis by occasion & budget, active Privé coupons, silk care, or delivery timelines.',
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    chatService
      .getStatus()
      .then((status) => {
        if (!active || !status) return;
        if (status.mode === 'hf-rag-space') {
          setStatusLabel('Live HF Space RAG · Online');
          setIsAiLive(true);
        } else if (status.mode === 'hf-router-rag' || status.hfRouterConfigured) {
          setStatusLabel('Live Gemini RAG · Online');
          setIsAiLive(true);
        } else {
          setStatusLabel('Couture Archive · Online');
          setIsAiLive(Boolean(status.ready));
        }
      })
      .catch(() => {
        if (active) setStatusLabel('Couture Stylist · Ready');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen, sending]);

  useEffect(() => {
    const handleExternalPrompt = (event: Event) => {
      const custom = event as CustomEvent<{ prompt?: string }>;
      setIsOpen(true);
      const prompt = custom.detail?.prompt?.trim();
      if (prompt) {
        void sendPrompt(prompt);
      }
    };
    window.addEventListener('sv:ask-siya', handleExternalPrompt);
    return () => window.removeEventListener('sv:ask-siya', handleExternalPrompt);
  });

  const shouldHide = HIDDEN_PATH_PREFIXES.some((prefix) =>
    location.pathname.toLowerCase().startsWith(prefix)
  );
  if (shouldHide) {
    return null;
  }

  const sendPrompt = async (text: string) => {
    const query = text.trim();
    if (!query || sending) return;

    const userMsg: UiMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: query,
    };

    const history: ChatTurn[] = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const res = await chatService.ask(query, history);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          products: res.products || [],
          sources: res.sources || [],
          mode: res.mode,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content:
            'Siya is momentarily busy with another patron. Please browse our collections directly or open Concierge Support (/support).',
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  const resetChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        content:
          'Namaste! I am Siya. Ask me anything about Siya Vastra weaves, men’s couture, tailoring, active Privé coupons, or delivery.',
      },
    ]);
  };

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 sm:right-5 z-50 flex flex-col items-end gap-3 mb-[env(safe-area-inset-bottom)]">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Siya — Siya Vastra Couture Stylist"
          className={`${
            isExpanded ? 'w-[94vw] sm:w-[460px] max-h-[78vh] sm:max-h-[84vh]' : 'w-[92vw] sm:w-[400px] max-h-[72vh] sm:max-h-[78vh]'
          } rounded-3xl bg-white/95 backdrop-blur-xl border border-amber-500/25 shadow-[0_24px_60px_-15px_rgba(80,7,36,0.38)] overflow-hidden flex flex-col transition-all duration-200 animate-in fade-in slide-in-from-bottom-4`}
        >
          {/* Royal Atelier Header */}
          <div className="relative bg-gradient-to-r from-[#45061f] via-[#881337] to-[#6b0f2c] px-4 py-3.5 text-white flex items-center justify-between gap-2 border-b border-amber-300/25">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-300/25 to-rose-950/60 border border-amber-300/45 flex items-center justify-center flex-shrink-0 shadow-inner">
                <SiyaAvatarIcon className="w-6 h-6" />
                {isAiLive && (
                  <span
                    title="Online"
                    className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#6b0f2c]"
                  />
                )}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif font-bold text-base tracking-wide truncate">
                    Siya
                  </span>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-amber-300/20 border border-amber-300/40 text-[9px] font-bold uppercase tracking-wider text-amber-200">
                    <Sparkles className="w-2.5 h-2.5" />
                    Stylist AI
                  </span>
                </div>
                <p className="text-[10px] text-rose-100/90 truncate">{statusLabel}</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                title={isExpanded ? 'Compact view' : 'Expand view'}
                aria-label={isExpanded ? 'Compact Siya chat' : 'Expand Siya chat'}
                className="hidden sm:inline-flex p-1.5 rounded-lg hover:bg-white/15 text-rose-100 cursor-pointer transition-colors"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={resetChat}
                title="Start new conversation"
                aria-label="Reset Siya chat"
                className="p-1.5 rounded-lg hover:bg-white/15 text-rose-100 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Siya chat"
                className="p-1.5 rounded-lg hover:bg-white/15 text-rose-100 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-gradient-to-b from-[#faf8f6] to-[#fff5f6]/70 min-h-[270px]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div className={`flex items-end gap-2 max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  {msg.role === 'assistant' && (
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#881337] to-[#500724] border border-amber-300/40 flex items-center justify-center flex-shrink-0 mb-0.5">
                      <SiyaAvatarIcon className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-[#6b0f2c] to-[#9f1239] text-white rounded-br-sm'
                        : 'bg-white border border-rose-200/70 text-slate-800 rounded-bl-sm'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      renderFormattedAiMessage(msg.content)
                    ) : (
                      <p className="whitespace-pre-line">{msg.content}</p>
                    )}
                  </div>
                </div>

                {/* Source Grounding Pills */}
                {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                  <div className="mt-1.5 pl-8 flex flex-wrap gap-1">
                    {Array.from(new Set(msg.sources)).slice(0, 3).map((src) => (
                      <span
                        key={`${msg.id}-src-${src}`}
                        className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200/80 text-[9px] font-semibold text-amber-900"
                      >
                        {SOURCE_LABELS[src] || src}
                      </span>
                    ))}
                  </div>
                )}

                {/* Grounded Product Recommendation Cards */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-2 pl-8 space-y-1.5 w-full max-w-[94%]">
                    {msg.products.map((prod) => (
                      <Link
                        key={`${msg.id}-${prod.id}`}
                        to={prod.url || `/products/${prod.id}`}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-2xl bg-white border border-rose-200/80 hover:border-[#881337] hover:bg-rose-50/40 hover:-translate-y-0.5 transition-all shadow-2xs group"
                      >
                        {prod.imageUrl ? (
                          <img
                            src={prod.imageUrl}
                            alt={prod.name}
                            className="w-11 h-14 rounded-xl object-cover flex-shrink-0 border border-rose-100"
                          />
                        ) : (
                          <div className="w-11 h-14 rounded-xl bg-rose-50 border border-rose-100 flex-shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-bold text-slate-900 line-clamp-1 group-hover:text-[#881337]">
                            {prod.name}
                          </span>
                          <span className="block text-[10px] text-slate-500 truncate">
                            {prod.categoryName} · {prod.stock > 0 ? 'In Stock' : 'Waitlist'}
                          </span>
                          <span className="block text-xs font-serif font-extrabold text-[#881337] mt-0.5">
                            ₹{Number(prod.price).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-rose-400 group-hover:text-[#881337] group-hover:translate-x-0.5 transition-transform flex-shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-end gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#881337] to-[#500724] border border-amber-300/40 flex items-center justify-center flex-shrink-0">
                  <SiyaAvatarIcon className="w-4 h-4" />
                </div>
                <div className="rounded-2xl rounded-bl-sm bg-white border border-rose-200/70 px-3.5 py-2.5 text-xs text-slate-600 flex items-center gap-2 shadow-2xs">
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#881337] animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#881337] animate-bounce" />
                  </span>
                  <span className="text-[11px] font-medium">Siya is curating...</span>
                </div>
              </div>
            )}

            {/* Quick Starter Prompts on Fresh Session */}
            {messages.length <= 1 && !sending && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendPrompt(prompt)}
                    className="px-2.5 py-1.5 rounded-full bg-white border border-rose-200/90 text-[11px] font-semibold text-[#881337] hover:bg-rose-50 hover:border-[#881337]/40 transition-all cursor-pointer text-left shadow-2xs"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white border-t border-rose-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Siya about sarees, sherwanis, shipping..."
              aria-label="Ask Siya"
              className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#faf8f6] border border-rose-200/80 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#881337] focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message to Siya"
              className="p-2.5 rounded-xl bg-gradient-to-r from-[#6b0f2c] to-[#9f1239] hover:brightness-110 text-white disabled:opacity-45 transition-all cursor-pointer flex-shrink-0 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Dynamic Launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Minimize Siya chat' : 'Open Siya AI Stylist'}
        className="group relative inline-flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full bg-gradient-to-r from-[#500724] via-[#881337] to-[#9f1239] text-white text-xs sm:text-sm font-semibold shadow-2xl shadow-rose-950/35 border border-amber-300/45 hover:scale-[1.04] active:scale-[0.97] transition-all cursor-pointer"
      >
        <span className="relative flex items-center justify-center w-7 h-7 rounded-full bg-amber-300/20 border border-amber-300/50 group-hover:rotate-6 transition-transform">
          <SiyaAvatarIcon className="w-5 h-5" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#6b0f2c] animate-pulse" />
        </span>
        <span className="tracking-wide">Ask Siya</span>
      </button>
    </div>
  );
};
