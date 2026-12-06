import React, { useEffect, useState } from 'react';
import { Download, Smartphone, Sparkles, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'sv_pwa_prompt_dismissed_at';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function shouldShowInstallPrompt(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.matchMedia?.('(display-mode: standalone)').matches) return false;
    const raw = localStorage.getItem(DISMISS_KEY);
    if (!raw) return true; // New user
    const last = Number(raw);
    if (!Number.isFinite(last)) return true;
    return Date.now() - last > SEVEN_DAYS_MS; // Returning after > 7 days
  } catch {
    return false;
  }
}

export const PwaInstallBanner: React.FC = () => {
  const [visible, setVisible] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const ua = window.navigator.userAgent || '';
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIos(iosDevice);

    const eligible = shouldShowInstallPrompt();
    if (eligible && iosDevice) {
      setVisible(true);
    }

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (shouldShowInstallPrompt()) {
        setVisible(true);
      }
    };

    const handleManualOpen = () => {
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('sv:open-pwa-install', handleManualOpen);
    const timer = eligible
      ? window.setTimeout(() => {
          setVisible(true);
        }, 2500)
      : undefined;

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('sv:open-pwa-install', handleManualOpen);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      dismiss();
      return;
    }
    dismiss();
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Install Siya Vastra App"
      className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-6 sm:right-auto sm:w-[370px] z-40 rounded-3xl bg-gradient-to-br from-[#50071f] via-[#7c0f33] to-[#3d0717] text-white p-4 shadow-2xl border border-amber-300/35 backdrop-blur-md"
    >
      <div className="flex items-start gap-3">
        <img
          src="/icons/icon-192.png"
          alt="Siya Vastra App Icon"
          className="w-12 h-12 rounded-2xl border border-amber-300/50 shadow-md shrink-0 bg-[#881337]"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-amber-200">
              <Sparkles className="w-3 h-3 text-amber-300" />
              Siya Vastra Mobile App
            </span>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss install prompt"
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-rose-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <h3 className="text-sm font-serif font-bold text-white mt-0.5">
            Install for Faster Couture Shopping
          </h3>
          <p className="text-[11px] text-rose-100/85 mt-0.5 leading-snug">
            {isIos
              ? 'Tap Share (⬆) in Safari, then choose "Add to Home Screen".'
              : 'Get instant full-screen access, order alerts & AI styling right from your home screen.'}
          </p>

          <div className="mt-3 flex items-center gap-2">
            {!isIos && (
              <button
                type="button"
                onClick={() => void handleInstall()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-300 hover:bg-amber-200 text-[#4c0519] text-xs font-extrabold shadow-sm cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{deferredPrompt ? 'Install App' : 'Got It'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={dismiss}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-rose-100 cursor-pointer"
            >
              <Smartphone className="w-3 h-3" />
              <span>Not Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
