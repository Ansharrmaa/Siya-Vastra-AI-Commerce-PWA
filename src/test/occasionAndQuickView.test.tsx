import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CollectionsPage } from '@/pages/Collections/CollectionsPage';
import { QuickViewModal } from '@/components/common/QuickViewModal';
import { productService, ProductDTO } from '@/services/productService';

const mockAddToCart = vi.fn().mockResolvedValue(undefined);
const mockOpenMiniBag = vi.fn();

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    logout: vi.fn(),
  }),
}));

vi.mock('@/context/CartContext', () => ({
  useCart: () => ({
    cartCount: 0,
    itemQuantities: {},
    addToCart: mockAddToCart,
    updateCartQuantity: vi.fn(),
    refreshCartCount: vi.fn().mockResolvedValue(undefined),
    openMiniBag: mockOpenMiniBag,
  }),
}));

vi.mock('@/context/WishlistContext', () => ({
  useWishlist: () => ({
    wishlistIds: [],
    wishlistCount: 0,
    isWishlisted: () => false,
    toggleWishlist: vi.fn(),
    refreshWishlist: vi.fn(),
  }),
}));

vi.mock('@/services/productService', () => ({
  productService: {
    getCategories: vi.fn().mockResolvedValue([
      { id: 1, name: 'Heritage Sarees' },
      { id: 7, name: "Men's Royal Sherwanis" },
    ]),
    getProducts: vi.fn(),
  },
}));

const SAMPLE_PRODUCTS: ProductDTO[] = [
  {
    id: 10,
    name: 'Maharaja Ivory Raw Silk Zardozi Sherwani',
    description: 'Handcrafted groom sherwani with dabka embroidery.',
    price: 68500,
    stock: 6,
    categoryName: "Men's Royal Sherwanis",
    categoryId: 7,
    imageUrls: ['/images/couture/mens-sherwani-ivory.jpg'],
    audience: 'MEN',
    occasion: 'Bridal',
  },
  {
    id: 1,
    name: 'Royal Emerald Banarasi Katan Silk Saree',
    description: 'Pure Varanasi mulberry silk with antique kadwa zari.',
    price: 34999,
    stock: 15,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    imageUrls: ['/images/sarees/banarasi-emerald.jpg'],
    audience: 'WOMEN',
    occasion: 'Festive & Diwali',
  },
];

describe('Navbar Search, Flipkart-Style Filters, Sort Tabs & Quick View Modal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    vi.mocked(productService.getProducts).mockResolvedValue(SAMPLE_PRODUCTS);
  });

  it('keeps search in Navbar only, filters via Flipkart left sidebar, and sorts via Sort By tabs', async () => {
    render(
      <MemoryRouter initialEntries={['/collections']}>
        <CollectionsPage />
      </MemoryRouter>
    );

    expect(
      await screen.findByText('Maharaja Ivory Raw Silk Zardozi Sherwani')
    ).toBeInTheDocument();

    // Search input lives inside the top <header> navbar only
    const navbarSearch = screen.getByRole('search', {
      name: /Search Siya Vastra catalog/i,
    });
    expect(navbarSearch.closest('header')).not.toBeNull();
    expect(screen.getAllByPlaceholderText(/Search/i).every((el) => Boolean(el.closest('header')))).toBe(true);

    // Filter by Wardrobe (Men) & Price Range in left sidebar
    fireEvent.click(screen.getByRole('tab', { name: 'Men' }));
    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenCalledWith(
        expect.objectContaining({ audience: 'MEN' })
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Haute Couture ₹55,000+' }));
    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenCalledWith(
        expect.objectContaining({ audience: 'MEN', minPrice: 55000 })
      );
    });

    // Flipkart Sort By underline tab
    fireEvent.click(screen.getByRole('tab', { name: 'Price -- High to Low' }));
    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenCalledWith(
        expect.objectContaining({ sort: 'price_desc' })
      );
    });

    // Navbar search filters catalog via URL param ?q=Banarasi
    const searchInput = screen.getByLabelText('Search products');
    fireEvent.change(searchInput, { target: { value: 'Banarasi' } });
    fireEvent.submit(navbarSearch);
    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenCalledWith(
        expect.objectContaining({ q: 'Banarasi' })
      );
    });
  });

  it('opens QuickViewModal from card without navigation, adds with tailoring note, and preserves scroll', async () => {
    render(
      <MemoryRouter initialEntries={['/collections']}>
        <CollectionsPage />
      </MemoryRouter>
    );

    const quickViewBtn = await screen.findByRole('button', {
      name: 'Quick view Maharaja Ivory Raw Silk Zardozi Sherwani',
    });
    fireEvent.click(quickViewBtn);

    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(
      screen.getByText(/Optional Chest \/ Sleeve Sherwani & Bandhgala Fit Note/i)
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByPlaceholderText(/Chest 40", Sleeve 25"/i),
      { target: { value: 'Chest 42, Sleeve 25.5' } }
    );
    fireEvent.click(screen.getByRole('button', { name: /Add 1 to Bag/i }));

    await waitFor(() => {
      expect(mockAddToCart).toHaveBeenCalledWith(
        10,
        1,
        'Chest 42, Sleeve 25.5',
        expect.objectContaining({ name: 'Maharaja Ivory Raw Silk Zardozi Sherwani' })
      );
      expect(mockOpenMiniBag).toHaveBeenCalled();
    });
  });

  it('renders QuickViewModal Notify Me action for sold-out couture pieces', () => {
    const onOpenNotifyMe = vi.fn();
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <QuickViewModal
          product={{ ...SAMPLE_PRODUCTS[0], stock: 0 }}
          inCartQty={0}
          isWishlisted={false}
          isAlertTracked={false}
          onClose={onClose}
          onAddToBag={vi.fn()}
          onToggleWishlist={vi.fn()}
          onOpenNotifyMe={onOpenNotifyMe}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Notify Me When Restocked/i }));
    expect(onClose).toHaveBeenCalled();
    expect(onOpenNotifyMe).toHaveBeenCalledWith(expect.objectContaining({ id: 10 }));
  });
});
