import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  MessageCircleHeart,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { ChatRecommendedProduct, ChatTurn, chatService } from '@/services/chatService';

interface UiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  products?: ChatRecommendedProduct[];
  mode?: string;
}

const STARTER_PROMPTS = [
  'Banarasi sarees under ₹40,000',
  "Men's wedding Sherwanis",
  'Silk care & custom tailoring',
  'Shipping & 7-day returns',
];

const HIDDEN_PATH_PREFIXES = [
  '/admin',
  '/login',
  '/register',
  '/forgot-password',
  '/verify-otp',
  '/reset-password',
];

export const ConciergeChatWidget: React.FC = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Namaste! Welcome to Siya Vastra Atelier AI. Ask me for sarees or sherwanis by occasion & budget, active Privé coupons, silk care, or shipping timelines.',
    },
  ]);

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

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
            'Our Atelier Concierge is momentarily busy. You can browse our collections directly or open Concierge Support (/support).',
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
          'Namaste! Ask me anything about Siya Vastra weaves, men’s couture, tailoring, active Privé coupons, or delivery.',
      },
    ]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Siya Vastra Atelier AI Concierge"
          className="w-[92vw] sm:w-[390px] max-h-[78vh] rounded-3xl bg-white/95 backdrop-blur-xl border border-rose-900/15 shadow-2xl overflow-hidden flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#500724] via-[#881337] to-[#6b0f2c] px-4 py-3.5 text-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-2xl bg-amber-300/20 border border-amber-300/40 flex items-center justify-center text-amber-200 flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-serif font-bold text-sm truncate">Atelier AI Concierge</span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
                </div>
                <p className="text-[10px] text-rose-100/85 truncate">
                  RAG-Grounded Catalog &amp; Stylist Guide
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={resetChat}
                title="Start new conversation"
                aria-label="Reset concierge chat"
                className="p-1.5 rounded-lg hover:bg-white/15 text-rose-100 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI Concierge"
                className="p-1.5 rounded-lg hover:bg-white/15 text-rose-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#faf8f6]/75 min-h-[260px]"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-2xs ${
                    msg.role === 'user'
                      ? 'bg-[#881337] text-white rounded-br-sm'
                      : 'bg-white border border-rose-100 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>

                {/* Grounded Product Recommendation Cards */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-2 space-y-1.5 w-full max-w-[92%]">
                    {msg.products.map((prod) => (
                      <Link
                        key={`${msg.id}-${prod.id}`}
                        to={prod.url || `/products/${prod.id}`}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-2xl bg-white border border-rose-200/80 hover:border-[#881337] hover:bg-rose-50/40 transition-all shadow-2xs group"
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
                        <ArrowRight className="w-3.5 h-3.5 text-rose-400 group-hover:text-[#881337] flex-shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-2xl rounded-bl-sm bg-white border border-rose-100 px-3.5 py-2 text-xs text-slate-500 animate-pulse">
                  Consulting atelier archive...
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
                    className="px-2.5 py-1.5 rounded-full bg-white border border-rose-200 text-[11px] font-semibold text-[#881337] hover:bg-rose-50 transition-colors cursor-pointer text-left"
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
              placeholder="Ask about sarees, sherwanis, shipping..."
              aria-label="Ask Atelier AI"
              className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#faf8f6] border border-rose-200/80 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#881337]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send concierge question"
              className="p-2.5 rounded-xl bg-[#881337] hover:bg-[#6d0f2b] text-white disabled:opacity-45 transition-colors cursor-pointer flex-shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Minimize Atelier AI Concierge' : 'Open Siya Vastra AI Concierge'}
        className="inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-[#6b0f2c] via-[#881337] to-[#9f1239] text-white text-xs sm:text-sm font-semibold shadow-xl shadow-rose-950/30 border border-amber-300/35 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
      >
        <MessageCircleHeart className="w-4 h-4 text-amber-200" />
        <span>Ask Atelier AI</span>
      </button>
    </div>
  );
};
