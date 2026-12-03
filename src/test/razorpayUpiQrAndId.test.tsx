import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CheckoutPage } from '@/pages/Checkout/CheckoutPage';
import { paymentService } from '@/services/paymentService';
import { cartService } from '@/services/cartService';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react-router-dom')>();
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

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
    getCart: vi.fn(),
  },
}));

vi.mock('@/services/couponService', () => ({
  couponService: {
    getSavedCode: vi.fn().mockReturnValue(''),
    saveCode: vi.fn(),
    clearSavedCode: vi.fn(),
    validateCoupon: vi.fn(),
    getAvailableCoupons: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock('@/services/addressService', () => ({
  addressService: {
    listAddresses: vi.fn().mockResolvedValue([
      {
        id: 1,
        label: 'Home',
        fullName: 'Alice Patrons',
        phone: '9876543210',
        addressLine1: '12 Palace Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        country: 'India',
        isDefault: true,
      },
    ]),
    checkServiceability: vi.fn().mockResolvedValue({
      postalCode: '560001',
      serviceable: true,
      codAvailable: true,
      estimatedDays: 2,
      estimatedDate: 'Dec 5',
      serviceTier: 'Complimentary Insured Express',
      bannerText: 'Estimated delivery to 560001 by Dec 5',
    }),
  },
}));

vi.mock('@/services/paymentService', () => ({
  paymentService: {
    getProviders: vi.fn(),
    initiatePayment: vi.fn(),
    verifyPayment: vi.fn(),
    recordFailure: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('Razorpay UPI QR Code & UPI ID Payment Options', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(cartService.getCart).mockResolvedValue({
      items: [
        {
          productId: 25,
          name: 'Kashi Antique Gold Tissue Handwoven Sherwani & Pashmina Set',
          firstImageUrl: '/images/couture/mens-achkan-gold.jpg',
          unitPrice: 118000,
          quantity: 1,
          itemTotal: 118000,
          stock: 3,
        },
      ],
      summary: { subtotal: 118000, shipping: 0, totalProducts: 1, total: 118000 },
    });

    vi.mocked(paymentService.getProviders).mockResolvedValue([
      {
        provider: 'RAZORPAY',
        displayName: 'Razorpay',
        online: true,
        enabled: true,
        configured: true,
        description: 'UPI QR, UPI ID, Credit/Debit Cards & NetBanking (Razorpay Test API)',
        badge: 'Test Mode',
      },
      {
        provider: 'COD',
        displayName: 'Cash on Delivery',
        online: false,
        enabled: true,
        configured: true,
        description: 'Pay at doorstep',
        badge: 'Pay Later',
      },
    ]);

    vi.mocked(paymentService.initiatePayment).mockResolvedValue({
      orderNumber: 'ORD-MEN-901',
      orderStatus: 'PAYMENT_PENDING',
      provider: 'RAZORPAY',
      providerOrderId: 'order_test_qr901',
      paymentSessionId: 'sig_secret_token',
      publicKey: 'rzp_test_siyavastra',
      mode: 'test-simulated',
      amount: 118000,
      currency: 'INR',
      attemptNumber: 1,
      maxRetries: 5,
      instantConfirmed: false,
      message: 'Initialized',
    });

    vi.mocked(paymentService.verifyPayment).mockResolvedValue({
      orderNumber: 'ORD-MEN-901',
      status: 'PAID',
      paymentStatus: 'CAPTURED',
    } as never);
  });

  const fillShippingAddress = () => {
    fireEvent.change(screen.getByPlaceholderText('e.g. Ananya Sharma'), {
      target: { value: 'Aarav Singhania' },
    });
    fireEvent.change(screen.getByPlaceholderText('10-digit mobile number'), {
      target: { value: '9876543210' },
    });
    fireEvent.change(screen.getByPlaceholderText('House / Flat No., Building Name, Street'), {
      target: { value: '12 Royal Residency Road' },
    });
    fireEvent.change(screen.getByPlaceholderText('City'), {
      target: { value: 'Jaipur' },
    });
    fireEvent.change(screen.getByPlaceholderText('State'), {
      target: { value: 'Rajasthan' },
    });
    fireEvent.change(screen.getByPlaceholderText('6-digit PIN'), {
      target: { value: '302001' },
    });
  };

  it('opens Razorpay UPI QR screen with scannable QR and confirms QR payment', async () => {
    render(
      <MemoryRouter>
        <CheckoutPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByRole('button', { name: /UPI QR Code/i }, { timeout: 4000 })
    ).toBeInTheDocument();
    fillShippingAddress();

    fireEvent.click(screen.getByRole('button', { name: /Pay ₹1,18,000/i }));

    expect(await screen.findByText(/Scan with GPay, PhonePe, Paytm or BHIM/i)).toBeInTheDocument();
    expect(screen.getByText('siyavastra@razorpay')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Confirm QR Scan & Pay ₹1,18,000/i }));

    await waitFor(() => {
      expect(paymentService.verifyPayment).toHaveBeenCalledWith(
        expect.objectContaining({
          orderNumber: 'ORD-MEN-901',
          provider: 'RAZORPAY',
          providerOrderId: 'order_test_qr901',
        })
      );
      expect(mockNavigate).toHaveBeenCalledWith('/order-confirmation/ORD-MEN-901');
    });
  });

  it('validates and completes Razorpay UPI ID (VPA) payment flow', async () => {
    render(
      <MemoryRouter>
        <CheckoutPage />
      </MemoryRouter>
    );

    const upiModeBtn = await screen.findByRole(
      'button',
      { name: /UPI ID \(VPA\)/i },
      { timeout: 4000 }
    );
    fireEvent.click(upiModeBtn);

    const checkoutUpiInput = screen.getByLabelText('Checkout Razorpay UPI ID');
    fireEvent.change(checkoutUpiInput, { target: { value: 'aarav@okicici' } });
    fillShippingAddress();

    fireEvent.click(screen.getByRole('button', { name: /Pay ₹1,18,000/i }));

    const modalInput = await screen.findByLabelText('Modal Razorpay UPI ID');
    expect(modalInput).toHaveValue('aarav@okicici');

    // Invalid VPA should show validation message instead of submitting
    fireEvent.change(modalInput, { target: { value: 'invalid_vpa' } });
    fireEvent.click(screen.getByRole('button', { name: /Verify UPI & Pay/i }));
    expect(screen.getByText(/Enter a valid UPI ID/i)).toBeInTheDocument();
    expect(paymentService.verifyPayment).not.toHaveBeenCalled();

    // Valid VPA succeeds
    fireEvent.change(modalInput, { target: { value: 'aarav@okhdfcbank' } });
    fireEvent.click(screen.getByRole('button', { name: /Verify UPI & Pay ₹1,18,000 \(aarav@okhdfcbank\)/i }));

    await waitFor(() => {
      expect(paymentService.verifyPayment).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith('/order-confirmation/ORD-MEN-901');
    });
  });
});
