import React, { useEffect, useState } from 'react';
import { Crown, Moon, Sparkles, Sun, Sunset, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export function getTimeOfDayGreeting(hour: number): {
  label: string;
  subtitle: string;
  period: 'morning' | 'afternoon' | 'evening' | 'night';
} {
  if (hour >= 5 && hour < 12) {
    return {
      label: 'Good Morning',
      subtitle: 'Fresh handloom arrivals await you today.',
      period: 'morning',
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      label: 'Good Afternoon',
      subtitle: 'Welcome back to the Siya Vastra Atelier.',
      period: 'afternoon',
    };
  }
  if (hour >= 17 && hour < 21) {
    return {
      label: 'Good Evening',
      subtitle: 'Explore royal festive silks & evening drapes.',
      period: 'evening',
    };
  }
  return {
    label: 'Good Evening',
    subtitle: 'Private late-night atelier browsing is open.',
    period: 'night',
  };
}

export const LoginGreetingToast: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setVisible(false);
      return;
    }

    const sessionKey = `sv_login_greeted_${user.id || user.username}`;
    try {
      if (sessionStorage.getItem(sessionKey)) return;
      sessionStorage.setItem(sessionKey, '1');
    } catch {
      // ignore sessionStorage errors
    }

    setVisible(true);
    const timer = window.setTimeout(() => setVisible(false), 6000);
    return () => window.clearTimeout(timer);
  }, [isAuthenticated, user?.id, user?.username]);

  if (!visible || !user) return null;

  const hour = new Date().getHours();
  const { label, subtitle, period } = getTimeOfDayGreeting(hour);
  const displayName = user.fullName || user.username;
  const isAdmin = user.role === 'ADMIN';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Time of Day Welcome Greeting"
      className="fixed top-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[340px] rounded-2xl bg-[#fcfaf7]/95 backdrop-blur-xl border gold-hairline shadow-2xl p-4 flex items-start gap-3"
    >
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#881337] to-[#6b0f2b] text-amber-200 flex items-center justify-center shrink-0 shadow-sm">
        {isAdmin ? (
          <Crown className="w-5 h-5" />
        ) : period === 'morning' ? (
          <Sun className="w-5 h-5" />
        ) : period === 'afternoon' ? (
          <Sparkles className="w-5 h-5" />
        ) : period === 'evening' ? (
          <Sunset className="w-5 h-5" />
        ) : (
          <Moon className="w-5 h-5" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-[#881337]">
          {label}, {displayName}!
        </p>
        <p className="text-xs text-slate-600 mt-0.5 leading-snug">
          {isAdmin
            ? `Logged in as ${user.adminTier === 'SUB_ADMIN' ? 'Sub-Admin' : 'Main Admin'}. Command console ready.`
            : subtitle}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss welcome greeting"
        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
