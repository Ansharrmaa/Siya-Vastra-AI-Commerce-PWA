import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { CartProvider, useCart } from '@/context/CartContext';
import { MiniBagDrawer } from '@/components/common/MiniBagDrawer';
import { RecentlyViewedRail } from '@/components/common/RecentlyViewedRail';
import { NotifyMeModal } from '@/components/common/NotifyMeModal';
import {
  clearGuestCart,
} from '@/services/guestCartService';
import {
  clearRecentlyViewed,
  getRecentlyViewed,
  recordRecentlyViewed,
} from '@/services/recentlyViewedService';
import {
  getTrackedStockAlertProductIds,
  stockAlertService,
} from '@/services/stockAlertService';
import { ProductDTO } from '@/services/productService';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    logout: vi.fn(),
  }),
}));

vi.mock('@/services/stockAlertService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/stockAlertService')>();
  return {
    ...actual,
    stockAlertService: {
      ...actual.stockAlertService,
      subscribe: vi.fn(),
    },
  };
});

const MiniBagTriggerHarness: React.FC = () => {
  const { addToCart, openMiniBag } = useCart();
  return (
    <button
      type="button"
      onClick={async () => {
        await addToCart(42, 1, undefined, {
          name: 'Chanderi Gold Tissue Saree',
          unitPrice: 3200,
          firstImageUrl: '/chanderi.jpg',
          stock: 4,
        });
        openMiniBag();
      }}
    >
      Trigger Add to Bag
    </button>
  );
};

describe('Mini Bag Drawer, Recently Viewed Rail & Notify Me Alerts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    clearGuestCart();
    clearRecentlyViewed();
  });

  it('opens MiniBagDrawer on Add to Bag with free-shipping progress, qty stepping & close control', async () => {
    render(
      <BrowserRouter>
        <CartProvider>
          <MiniBagTriggerHarness />
          <MiniBagDrawer />
        </CartProvider>
      </BrowserRouter>
    );

    await act(async () => {
      fireEvent.click(screen.getByText('Trigger Add to Bag'));
    });

    expect(await screen.findByText('Your Couture Bag')).toBeInTheDocument();
    expect(screen.getByText('Chanderi Gold Tissue Saree')).toBeInTheDocument();
    expect(screen.getByText(/₹1,800/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Increase quantity/i }));
    await waitFor(() => {
      expect(
        screen.getByText(/Complimentary Insured Express Shipping Unlocked!/i)
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Continue Shopping/i }));
    expect(screen.queryByText('Your Couture Bag')).not.toBeInTheDocument();
  });

  it('records Recently Viewed products, excludes active product, and clears history', () => {
    const p1: ProductDTO = {
      id: 1,
      name: 'Varanasi Katan Crimson',
      description: 'Pure katan silk',
      price: 18499,
      stock: 5,
      categoryName: 'Heritage Sarees',
      categoryId: 1,
      imageUrls: ['/v1.jpg'],
    };
    const p2: ProductDTO = {
      id: 2,
      name: 'Sold Out Patola Heirlooms',
      description: 'Handwoven',
      price: 52000,
      stock: 0,
      categoryName: 'Patola',
      categoryId: 2,
      imageUrls: ['/p2.jpg'],
    };

    recordRecentlyViewed(p1);
    recordRecentlyViewed(p2);
    expect(getRecentlyViewed()).toHaveLength(2);

    render(
      <BrowserRouter>
        <RecentlyViewedRail excludeProductId={1} />
      </BrowserRouter>
    );

    expect(screen.queryByText('Varanasi Katan Crimson')).not.toBeInTheDocument();
    expect(screen.getByText('Sold Out Patola Heirlooms')).toBeInTheDocument();
    expect(screen.getByText('Sold Out · Notify Me')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Clear history'));
    expect(getRecentlyViewed()).toHaveLength(0);
    expect(screen.queryByText('Sold Out Patola Heirlooms')).not.toBeInTheDocument();
  });

  it('submits Back-in-Stock email alert from NotifyMeModal', async () => {
    vi.mocked(stockAlertService.subscribe).mockResolvedValue({
      subscribed: true,
      alreadySubscribed: false,
      productId: 7,
      productName: 'Royal Patola Heritage Saree',
      email: 'meera@gmail.com',
      message: 'Alert active! We will email meera@gmail.com when restocked.',
    });

    const onSubscribed = vi.fn();
    const outOfStockProduct: ProductDTO = {
      id: 7,
      name: 'Royal Patola Heritage Saree',
      description: 'Double ikat',
      price: 62000,
      stock: 0,
      categoryName: 'Heritage Sarees',
      categoryId: 1,
      imageUrls: ['/patola.jpg'],
    };

    render(
      <NotifyMeModal
        product={outOfStockProduct}
        onClose={vi.fn()}
        onSubscribed={onSubscribed}
      />
    );

    fireEvent.change(screen.getByPlaceholderText('you@gmail.com'), {
      target: { value: 'meera@gmail.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Ananya Sharma/i), {
      target: { value: 'Meera' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Notify Me via Email/i }));

    await waitFor(() => {
      expect(stockAlertService.subscribe).toHaveBeenCalledWith(
        7,
        'meera@gmail.com',
        'Meera'
      );
      expect(onSubscribed).toHaveBeenCalledWith(
        7,
        'Alert active! We will email meera@gmail.com when restocked.'
      );
    });

    expect(getTrackedStockAlertProductIds().has(7)).toBe(false); // mocked subscribe didn't call real markProductAlertTracked
  });
});
