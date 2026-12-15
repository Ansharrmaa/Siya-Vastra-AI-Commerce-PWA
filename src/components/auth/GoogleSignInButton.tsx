import React, { useEffect, useRef, useState } from 'react';
import { authService } from '@/services/authService';
import { useAuth } from '@/context/AuthContext';
import { User } from '@/types/auth';

interface GoogleSignInButtonProps {
  onSuccess: (user: User) => void;
  onError: (message: string) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (cfg: {
            client_id: string;
            callback: (resp: { credential?: string }) => void;
          }) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
        };
      };
    };
  }
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onSuccess,
  onError,
}) => {
  const { loginWithGoogle } = useAuth();
  const btnContainerRef = useRef<HTMLDivElement>(null);
  const [clientId, setClientId] = useState<string>(
    () => (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) || ''
  );
  const [setupNotice, setSetupNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (clientId) return;
    let active = true;
    authService
      .getGoogleClientId()
      .then((id) => {
        if (active && id) setClientId(id);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [clientId]);

  useEffect(() => {
    if (!clientId || !btnContainerRef.current) return;

    const initGoogleButton = () => {
      if (!window.google?.accounts?.id || !btnContainerRef.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp) => {
          if (!resp.credential) {
            onError('Google sign-in did not return a credential.');
            return;
          }
          setBusy(true);
          try {
            const user = await loginWithGoogle(resp.credential);
            onSuccess(user);
          } catch (err: unknown) {
            const apiErr = err as { message?: string };
            onError(apiErr?.message || 'Google sign-in failed.');
          } finally {
            setBusy(false);
          }
        },
      });
      btnContainerRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(btnContainerRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360,
        text: 'continue_with',
        shape: 'pill',
      });
    };

    if (window.google?.accounts?.id) {
      initGoogleButton();
      return;
    }

    const existingScript = document.getElementById('google-gsi-client');
    if (existingScript) {
      existingScript.addEventListener('load', initGoogleButton);
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-gsi-client';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initGoogleButton;
    document.head.appendChild(script);
  }, [clientId, loginWithGoogle, onSuccess, onError]);

  if (clientId) {
    return (
      <div className="space-y-2">
        <div ref={btnContainerRef} className="w-full flex justify-center min-h-[42px]" />
        {busy && (
          <p className="text-center text-xs text-slate-500">Verifying your Google account...</p>
        )}
      </div>
    );
  }

  const handleFallbackClick = async () => {
    setRetrying(true);
    setSetupNotice('Connecting to authentication server...');
    try {
      const id = await authService.getGoogleClientId();
      if (id) {
        setClientId(id);
        setSetupNotice(null);
      } else {
        setSetupNotice(
          'Google Sign-In is not configured on this server yet. Please sign in with your ID and password.'
        );
      }
    } catch {
      setSetupNotice(
        'Server is waking up. Please wait a few seconds and click Continue with Google again.'
      );
    } finally {
      setRetrying(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        disabled={retrying}
        onClick={handleFallbackClick}
        className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-2xl border border-rose-200 bg-white hover:bg-rose-50/70 disabled:opacity-60 text-xs font-semibold text-slate-800 shadow-sm transition-all cursor-pointer"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>Continue with Google</span>
      </button>
      {setupNotice && (
        <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">
          {setupNotice}
        </p>
      )}
    </div>
  );
};
