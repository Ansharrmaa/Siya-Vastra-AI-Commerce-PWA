import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import {
  addGuestItem,
  buildGuestCartDTO,
  clearGuestCart,
  getGuestBagState,
  getGuestItems,
  mergeGuestCartIntoServer,
  removeGuestItem,
  updateGuestItemQuantity,
} from '@/services/guestCartService';
import { CartProvider, useCart } from '@/context/CartContext';
import { CartPage } from '@/pages/Cart/CartPage';
import { cartService } from '@/services/cartService';
import { productService } from '@/services/productService';

let mockAuthState = {
  user: null as { id: number; username: string; email: string; role: string; createdAt: string } | null,
  isAuthenticated: false,
  isLoading: false,
  logout: vi.fn(),
};

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => mockAuthState,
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
    getCartCount: vi.fn().mockResolvedValue(0),
    addToCart: vi.fn(),
    updateCart: vi.fn(),
    removeFromCart: vi.fn(),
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
    clearSavedCode: vi.fn(),
    validateCoupon: vi.fn(),
    getAvailableCoupons: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock('@/services/addressService', () => ({
  addressService: {
    listAddresses: vi.fn().mockResolvedValue([]),
    checkServiceability: vi.fn(),
  },
}));

const CartContextHarness: React.FC = () => {
  const { cartCount, itemQuantities, addToCart, updateCartQuantity } = useCart();
  return (
    <div>
      <span data-testid="bag-count">{cartCount}</span>
      <span data-testid="item-qty">{itemQuantities[11] || 0}</span>
      <button
        type="button"
        onClick={() =>
          addToCart(11, 2, 'Pico & Fall finish', {
            name: 'Paithani Peacock Silk Saree',
            unitPrice: 18500,
            firstImageUrl: '/paithani.jpg',
            stock: 5,
          })
        }
      >
        Add Guest Saree
      </button>
      <button type="button" onClick={() => updateCartQuantity(11, 3)}>
        Set Qty 3
      </button>
    </div>
  );
};

describe('Guest Bag Storage & Auto-Merge', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearGuestCart();
    mockAuthState = {
      user: null,
      isAuthenticated: false,
      isLoading: false,
      logout: vi.fn(),
    };
  });

  it('persists guest items in localStorage and computes shipping threshold accurately', () => {
    addGuestItem(101, 1, 'Gold Zari Blouse', {
      name: 'Chanderi Silk Saree',
      unitPrice: 3200,
      firstImageUrl: '/chanderi.jpg',
      stock: 4,
    });

    let dto = buildGuestCartDTO();
    expect(dto.summary.subtotal).toBe(3200);
    expect(dto.summary.shipping).toBe(250);
    expect(dto.summary.total).toBe(3450);

    updateGuestItemQuantity(101, 2);
    dto = buildGuestCartDTO();
    expect(dto.summary.subtotal).toBe(6400);
    expect(dto.summary.shipping).toBe(0);
    expect(dto.summary.total).toBe(6400);
    expect(getGuestBagState()).toEqual({ count: 2, quantities: { 101: 2 } });

    removeGuestItem(101);
    expect(getGuestItems()).toHaveLength(0);
  });

  it('auto-merges queued guest items into /api/cart when customer logs in', async () => {
    vi.mocked(cartService.addToCart).mockResolvedValue({
      items: [
        {
          productId: 11,
          name: 'Paithani Peacock Silk Saree',
          firstImageUrl: '/paithani.jpg',
          unitPrice: 18500,
          quantity: 2,
          itemTotal: 37000,
          stock: 5,
          customizationNote: 'Pico & Fall finish',
        },
      ],
      summary: { subtotal: 37000, shipping: 0, totalProducts: 2, total: 37000 },
    });
    vi.mocked(cartService.getCart).mockResolvedValue({
      items: [
        {
          productId: 11,
          name: 'Paithani Peacock Silk Saree',
          firstImageUrl: '/paithani.jpg',
          unitPrice: 18500,
          quantity: 2,
          itemTotal: 37000,
          stock: 5,
          customizationNote: 'Pico & Fall finish',
        },
      ],
      summary: { subtotal: 37000, shipping: 0, totalProducts: 2, total: 37000 },
    });

    const { rerender } = render(
      <CartProvider>
        <CartContextHarness />
      </CartProvider>
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Add Guest Saree'));
    });

    expect(screen.getByTestId('bag-count')).toHaveTextContent('2');
    expect(screen.getByTestId('item-qty')).toHaveTextContent('2');
    expect(cartService.addToCart).not.toHaveBeenCalled();
    expect(getGuestItems()).toHaveLength(1);

    mockAuthState = {
      user: {
        id: 2,
        username: 'alice',
        email: 'alice@example.com',
        role: 'CUSTOMER',
        createdAt: '',
      },
      isAuthenticated: true,
      isLoading: false,
      logout: vi.fn(),
    };

    rerender(
      <CartProvider>
        <CartContextHarness />
      </CartProvider>
    );

    await waitFor(() => {
      expect(cartService.addToCart).toHaveBeenCalledTimes(1);
      expect(cartService.addToCart).toHaveBeenCalledWith(11, 2, 'Pico & Fall finish');
      expect(getGuestItems()).toHaveLength(0);
    });

    expect(screen.getByTestId('bag-count')).toHaveTextContent('2');
  });

  it('merges items sequentially and clears each one safely', async () => {
    addGuestItem(1, 1, undefined, { name: 'Saree A', unitPrice: 6000, stock: 5 });
    addGuestItem(2, 2, 'Contrast Piping', { name: 'Saree B', unitPrice: 7000, stock: 5 });

    const serverSpy = vi.fn().mockResolvedValue({});
    const merged = await mergeGuestCartIntoServer(serverSpy);

    expect(merged).toBe(2);
    expect(serverSpy).toHaveBeenNthCalledWith(1, 1, 1, undefined);
    expect(serverSpy).toHaveBeenNthCalledWith(2, 2, 2, 'Contrast Piping');
    expect(getGuestItems()).toHaveLength(0);
  });

  it('renders Guest Bag in CartPage with live totals and Sign In to Checkout CTA', async () => {
    addGuestItem(8, 1, 'Tassels on Pallu', {
      name: 'Royal Emerald Banarasi Katan Silk Saree',
      unitPrice: 34999,
      firstImageUrl: '/emerald.jpg',
      stock: 5,
    });
    vi.mocked(productService.getProducts).mockResolvedValue([
      {
        id: 8,
        name: 'Royal Emerald Banarasi Katan Silk Saree',
        description: 'Pure silk',
        price: 34999,
        stock: 5,
        categoryName: 'Banarasi',
        categoryId: 1,
        imageUrls: ['/emerald.jpg'],
      },
    ]);

    render(
      <BrowserRouter>
        <CartProvider>
          <CartPage />
        </CartProvider>
      </BrowserRouter>
    );

    expect(await screen.findByText(/Guest Bag Active:/i)).toBeInTheDocument();
    expect(
      screen.getAllByText('Royal Emerald Banarasi Katan Silk Saree').length
    ).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Tassels on Pallu/i)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Sign In to Proceed to Checkout/i })
    ).toHaveAttribute('href', '/login');
    expect(cartService.getCart).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /Increase quantity/i }));
    await waitFor(() => {
      expect(getGuestBagState()).toEqual({ count: 2, quantities: { 8: 2 } });
    });
  });
});
