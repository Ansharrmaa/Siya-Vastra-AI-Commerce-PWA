import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { CheckoutPage } from '@/pages/Checkout/CheckoutPage';
import { paymentService } from '@/services/paymentService';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, username: 'alice', email: 'alice@example.com', role: 'CUSTOMER', createdAt: '' },
    isAuthenticated: true,
    isLoading: false,
    logout: vi.fn(),
  }),
}));

vi.mock('@/context/CartContext', () => ({
  useCart: () => ({
    cartCount: 1,
    refreshCartCount: vi.fn().mockResolvedValue(undefined),
    setCartCount: vi.fn(),
  }),
}));

vi.mock('@/context/WishlistContext', () => ({
  useWishlist: () => ({
    wishlistIds: new Set(),
    wishlistCount: 0,
    isWishlisted: () => false,
    toggleWishlist: vi.fn(),
    refreshWishlist: vi.fn(),
  }),
}));

vi.mock('@/services/cartService', () => ({
  cartService: {
    getCart: vi.fn().mockResolvedValue({
      items: [
        {
          productId: 8,
          name: 'Royal Emerald Banarasi Katan Silk Saree',
          unitPrice: 34999,
          quantity: 1,
          itemTotal: 34999,
          firstImageUrl: '/images/sarees/banarasi-emerald.jpg',
          stock: 6,
        },
      ],
      summary: {
        subtotal: 34999,
        shipping: 0,
        totalProducts: 1,
        total: 34999,
      },
    }),
  },
}));

vi.mock('@/services/couponService', () => ({
  couponService: {
    getSavedCode: vi.fn().mockReturnValue(''),
    saveCode: vi.fn(),
    validateCoupon: vi.fn(),
    getAvailableCoupons: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock('@/services/addressService', () => ({
  addressService: {
    listAddresses: vi.fn().mockResolvedValue([]),
    checkServiceability: vi.fn().mockResolvedValue({
      postalCode: '560076',
      serviceable: true,
      codAvailable: true,
      estimatedDays: 2,
      estimatedDate: 'Dec 2',
      serviceTier: 'Complimentary Insured Express',
      bannerText: 'Estimated delivery to 560076 by Dec 2 — Complimentary Insured Express',
    }),
  },
}));

vi.mock('@/services/paymentService', () => ({
  paymentService: {
    getProviders: vi.fn().mockResolvedValue([
      {
        provider: 'RAZORPAY',
        displayName: 'Razorpay',
        online: true,
        enabled: true,
        configured: true,
        description: 'UPI, Cards, NetBanking',
        badge: 'Test Mode',
      },
      {
        provider: 'COD',
        displayName: 'Cash on Delivery',
        online: false,
        enabled: true,
        configured: true,
        description: 'Pay via cash or UPI upon white-glove doorstep delivery',
        badge: 'Pay at Doorstep',
      },
    ]),
    initiatePayment: vi.fn().mockResolvedValue({
      orderNumber: 'ORD-TEST1234',
      orderStatus: 'SUCCESS',
      paymentStatus: 'SUCCESS',
      provider: 'COD',
      totalAmount: 34999,
      currency: 'INR',
      attemptNumber: 1,
      onlineCheckoutRequired: false,
      retryAllowed: false,
    }),
  },
}));

describe('CheckoutPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders payment options and submits COD order cleanly', async () => {
    const user = userEvent.setup();

    render(
      <BrowserRouter>
        <CheckoutPage />
      </BrowserRouter>
    );

    expect(
      await screen.findByText(/royal emerald banarasi katan silk saree/i, {}, { timeout: 4000 })
    ).toBeInTheDocument();
    expect(screen.getByText('Razorpay')).toBeInTheDocument();
    const codOption = screen.getByText(/cash on delivery/i);
    expect(codOption).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/ananya sharma/i), 'Alice Couture');
    await user.type(screen.getByPlaceholderText(/10-digit mobile number/i), '9876543210');
    await user.type(screen.getByPlaceholderText(/house \/ flat no\./i), '42 Residency Road');
    await user.type(screen.getByPlaceholderText(/^city$/i), 'Bengaluru');
    await user.type(screen.getByPlaceholderText(/^state$/i), 'Karnataka');
    await user.type(screen.getAllByPlaceholderText(/6-digit pin/i)[0], '560076');

    await user.click(codOption);
    const submitBtn = screen.getByRole('button', { name: /place cash on delivery order/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(paymentService.initiatePayment).toHaveBeenCalledWith(
        expect.objectContaining({
          provider: 'COD',
          shippingAddress: expect.objectContaining({
            fullName: 'Alice Couture',
            postalCode: '560076',
          }),
        })
      );
    });
  });
});
