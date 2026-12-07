import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppHeader } from '@/components/layout/AppHeader';
import { CollectionsPage } from '@/pages/Collections/CollectionsPage';
import { QuickViewModal } from '@/components/common/QuickViewModal';
import { CartPage } from '@/pages/Cart/CartPage';
import { CheckoutPage } from '@/pages/Checkout/CheckoutPage';
import { productService, ProductDTO } from '@/services/productService';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 1,
      username: 'atelier_admin',
      email: 'admin@siyavastra.com',
      role: 'ADMIN',
      active: true,
    },
    isAuthenticated: true,
    isLoading: false,
    logout: vi.fn(),
  }),
}));

vi.mock('@/context/CartContext', () => ({
  useCart: () => ({
    cart: null,
    cartCount: 0,
    itemQuantities: {},
    isMergingGuestCart: false,
    isMiniBagOpen: false,
    openMiniBag: vi.fn(),
    closeMiniBag: vi.fn(),
    addToCart: vi.fn().mockRejectedValue(new Error('Administrator accounts cannot add items')),
    updateCartQuantity: vi.fn(),
    refreshCartCount: vi.fn().mockResolvedValue(undefined),
  }),
}));

vi.mock('@/context/WishlistContext', () => ({
  useWishlist: () => ({
    wishlistProducts: [],
    wishlistIds: [],
    wishlistCount: 0,
    refreshWishlist: vi.fn().mockResolvedValue(undefined),
    toggleWishlist: vi.fn(),
    removeFromWishlist: vi.fn(),
  }),
}));

vi.mock('@/services/productService', () => ({
  productService: {
    getCategories: vi.fn().mockResolvedValue([{ id: 7, name: "Men's Royal Sherwanis" }]),
    getProducts: vi.fn(),
  },
}));

const SAMPLE_PRODUCT: ProductDTO = {
  id: 15,
  name: 'Nizam Emerald Silk Achkan Sherwani Set',
  description: 'Emerald green raw silk Achkan jacket with hand-embroidered collars.',
  price: 54999,
  stock: 7,
  categoryName: "Men's Royal Sherwanis",
  categoryId: 7,
  imageUrls: ['/images/couture/mens-nizam-emerald-achkan.jpg'],
  audience: 'MEN',
  occasion: 'Wedding Guest',
  averageRating: 5.0,
  reviewCount: 2,
};

describe('Admin Storefront Return Navigation & Order Restrictions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    vi.mocked(productService.getProducts).mockResolvedValue([SAMPLE_PRODUCT]);
  });

  it('shows Admin Dashboard return button and hides cart/wishlist icons in AppHeader for ADMIN', () => {
    render(
      <MemoryRouter initialEntries={['/customerhome']}>
        <AppHeader />
      </MemoryRouter>
    );

    const adminReturnLink = screen.getByRole('link', { name: 'Return to Admin Dashboard' });
    expect(adminReturnLink.getAttribute('href')).toBe('/admin/dashboard');

    expect(screen.queryByRole('button', { name: 'View Shopping Cart' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'View Saved Wishlist' })).toBeNull();

    // Open Admin dropdown and verify Admin link is present without customer Orders/Wishlist links
    fireEvent.click(screen.getByText('atelier_admin'));
    const backLink = screen.getByRole('link', { name: /Back to Admin Dashboard/i });
    expect(backLink.getAttribute('href')).toBe('/admin/dashboard');
    expect(screen.queryByRole('link', { name: 'Orders' })).toBeNull();
    expect(screen.queryByRole('link', { name: /Saved Wishlist/i })).toBeNull();
  });

  it('hides Add to Cart and Wishlist actions on Storefront CollectionsPage cards for ADMIN', async () => {
    render(
      <MemoryRouter initialEntries={['/collections']}>
        <CollectionsPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText('Nizam Emerald Silk Achkan Sherwani Set')
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /Admin Preview/i }).getAttribute('href')).toBe(
      '/admin/dashboard'
    );
    expect(screen.queryByRole('button', { name: /Add to Cart/i })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Save to Wishlist' })).toBeNull();
  });

  it('shows Admin Preview notice instead of Add to Bag inside QuickViewModal for ADMIN', () => {
    render(
      <MemoryRouter>
        <QuickViewModal
          product={SAMPLE_PRODUCT}
          inCartQty={0}
          isWishlisted={false}
          isAlertTracked={false}
          onClose={vi.fn()}
          onAddToBag={vi.fn()}
          onToggleWishlist={vi.fn()}
          onOpenNotifyMe={vi.fn()}
        />
      </MemoryRouter>
    );

    expect(screen.getByText('Admin Preview Mode')).toBeInTheDocument();
    expect(
      screen.getByText(/Ordering and shopping bag actions are disabled for Administrator accounts/i)
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Add 1 to Bag/i })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Toggle Wishlist' })).toBeNull();
  });

  it('blocks ADMIN from CartPage and CheckoutPage with Return to Admin Dashboard CTA', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/cart']}>
        <CartPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Administrator Ordering Disabled')).toBeInTheDocument();
    const cartReturnLinks = screen.getAllByRole('link', { name: /Return to Admin Dashboard/i });
    expect(cartReturnLinks.length).toBeGreaterThanOrEqual(2);
    cartReturnLinks.forEach((link) => expect(link.getAttribute('href')).toBe('/admin/dashboard'));
    unmount();

    render(
      <MemoryRouter initialEntries={['/checkout']}>
        <CheckoutPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Administrator Checkout Restricted')).toBeInTheDocument();
    const checkoutReturnLinks = screen.getAllByRole('link', {
      name: /Return to Admin Dashboard/i,
    });
    expect(checkoutReturnLinks.length).toBeGreaterThanOrEqual(2);
    checkoutReturnLinks.forEach((link) => expect(link.getAttribute('href')).toBe('/admin/dashboard'));
  });
});
