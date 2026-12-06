import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { PwaInstallBanner } from '@/components/common/PwaInstallBanner';
import { LoginGreetingToast, getTimeOfDayGreeting } from '@/components/common/LoginGreetingToast';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 1,
      username: 'ansh',
      fullName: 'Ansh Sharma',
      role: 'ADMIN',
      adminTier: 'MAIN_ADMIN',
    },
    isAuthenticated: true,
  }),
}));

describe('PWA Install Banner & Time-of-Day Login Greeting', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.useFakeTimers();
  });

  it('shows luxury PWA install popup for new visitors and hides for 7 days on dismiss', () => {
    render(<PwaInstallBanner />);

    act(() => {
      vi.advanceTimersByTime(2600);
    });

    expect(screen.getByRole('dialog', { name: /Install Siya Vastra App/i })).toBeInTheDocument();
    expect(screen.getByText(/Install for Faster Couture Shopping/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Not Now/i }));
    expect(screen.queryByRole('dialog', { name: /Install Siya Vastra App/i })).not.toBeInTheDocument();
    expect(localStorage.getItem('sv_pwa_prompt_dismissed_at')).toBeTruthy();
  });

  it('computes accurate time-of-day greetings and greets logged-in user by name', () => {
    expect(getTimeOfDayGreeting(9).label).toBe('Good Morning');
    expect(getTimeOfDayGreeting(14).label).toBe('Good Afternoon');
    expect(getTimeOfDayGreeting(19).label).toBe('Good Evening');

    render(<LoginGreetingToast />);
    expect(screen.getByText(/Ansh Sharma!/i)).toBeInTheDocument();
    expect(screen.getByText(/Main Admin/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Dismiss welcome greeting/i }));
    expect(screen.queryByText(/Ansh Sharma!/i)).not.toBeInTheDocument();
  });
});
