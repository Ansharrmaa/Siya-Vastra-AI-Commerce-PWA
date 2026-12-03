import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SiteFooter } from '@/components/layout/SiteFooter';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    logout: vi.fn(),
  }),
}));

describe('SiteFooter Flagship Maison Footer', () => {
  it('renders flagship boutique details, craft pillars, payment trust badges, and interactive policies', () => {
    const onSelectCollection = vi.fn();

    render(
      <BrowserRouter>
        <SiteFooter onSelectCollection={onSelectCollection} />
      </BrowserRouter>
    );

    expect(screen.getByText(/Flagship Maison: The Heritage Courtyard, Mehrauli/i)).toBeTruthy();
    expect(screen.getByText('GI-Tagged & Silk Mark Certified')).toBeTruthy();
    expect(screen.getByText('Razorpay Verified')).toBeTruthy();
    expect(screen.getByText('UPI QR & VPA')).toBeTruthy();
    expect(screen.getByText('256-Bit SSL & GST Compliant')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: "Men's Royal Sherwanis" }));
    expect(onSelectCollection).toHaveBeenCalledWith(
      expect.objectContaining({ audience: 'MEN', query: 'Sherwani' })
    );

    fireEvent.click(screen.getByRole('button', { name: /Shipping & 7-Day Returns/i }));
    expect(screen.getByText('Insured Express Shipping & 7-Day Returns')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByText('Insured Express Shipping & 7-Day Returns')).toBeNull();
  });
});
