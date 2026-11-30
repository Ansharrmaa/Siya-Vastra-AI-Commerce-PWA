import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { CartPage } from '@/pages/Cart/CartPage';
import { cartService } from '@/services/cartService';
import { addressService } from '@/services/addressService';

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
    addToCart: vi.fn(),
    updateQuantity: vi.fn(),
    removeItem: vi.fn(),
    clearCart: vi.fn(),
  },
}));

vi.mock('@/services/productService', () => ({
  productService: {
    getProducts: vi.fn().mockResolvedValue([]),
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
    listAddresses: vi.fn().mockResolvedValue([
      {
        id: 1,
        label: 'Home',
        addressLine1: '42 Residency Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560076',
        country: 'India',
        isDefault: true,
        formattedAddress: '42 Residency Road, Bengaluru, Karnataka - 560076',
      },
    ]),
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

describe('CartPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders cart item, order summary, and live PIN ETA banner', async () => {
    vi.mocked(cartService.getCart).mockResolvedValue({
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
    } as never);

    render(
      <BrowserRouter>
        <CartPage />
      </BrowserRouter>
    );

    expect(await screen.findByText(/royal emerald banarasi katan silk saree/i)).toBeInTheDocument();
    expect(await screen.findByText(/estimated delivery to 560076 by dec 2/i)).toBeInTheDocument();
    expect(addressService.checkServiceability).toHaveBeenCalled();
    expect(screen.getByRole('link', { name: /proceed to checkout/i })).toBeInTheDocument();
  });
});
