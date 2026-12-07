import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StateHeritageStrip } from '@/components/home/StateHeritageStrip';
import { HeritageAtlasPage } from '@/pages/Heritage/HeritageAtlasPage';
import { INDIAN_STATE_COUTURE } from '@/data/indianStateCouture';

const mockGetProducts = vi.fn();
const mockAddToCart = vi.fn();

vi.mock('@/services/productService', () => ({
  productService: {
    getProducts: (...args: unknown[]) => mockGetProducts(...args),
  },
}));

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    logout: vi.fn(),
  }),
}));

vi.mock('@/context/CartContext', () => ({
  useCart: () => ({
    cartCount: 0,
    itemQuantities: {},
    addToCart: (...args: unknown[]) => mockAddToCart(...args),
    updateCartQuantity: vi.fn(),
  }),
}));

vi.mock('@/context/WishlistContext', () => ({
  useWishlist: () => ({
    wishlistCount: 0,
    wishlistIds: [] as number[],
    toggleWishlist: vi.fn(),
  }),
}));

describe('Weaves of India — Heritage Atlas', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.scrollTo = vi.fn();
    mockAddToCart.mockResolvedValue(undefined);
    mockGetProducts.mockResolvedValue([
      {
        id: 201,
        name: 'Maheshwari Narmada-Wave Reversible Saree',
        description: 'Leher & Fort-Wall Bugdi Zari Border.',
        price: 14500,
        stock: 0,
        categoryName: 'Heritage Sarees',
        categoryId: 1,
        imageUrls: [],
        originState: 'Madhya Pradesh',
      },
      {
        id: 302,
        name: 'Chanderi Tissue Anarkali Suit with Resham Threadwork',
        description: 'Elegant Chanderi tissue anarkali.',
        price: 9499,
        stock: 25,
        categoryName: 'Kurta & Sets',
        categoryId: 3,
        imageUrls: ['/images/couture/womens-chanderi-tissue-anarkali.jpg'],
        audience: 'WOMEN',
        occasion: 'Puja & Temple',
        originState: 'Madhya Pradesh',
      },
    ]);
  });

  it('guarantees 10 garments for completed states and 5 combined garments for remaining states', () => {
    expect(INDIAN_STATE_COUTURE.length).toBe(18);
    const liveStates = new Set([
      'rajasthan',
      'uttar-pradesh',
      'gujarat',
      'maharashtra',
      'tamil-nadu',
      'kerala',
      'karnataka',
      'telangana',
    ]);
    for (const state of INDIAN_STATE_COUTURE) {
      const total = state.womensWardrobe.length + state.mensWardrobe.length;
      if (state.id === 'rajasthan' || state.id === 'uttar-pradesh' || state.id === 'gujarat') {
        expect(total).toBe(10);
      } else {
        expect(total).toBe(5);
      }
      if (liveStates.has(state.id)) {
        expect(state.isAvailable).toBe(true);
      } else {
        expect(state.isAvailable).toBeFalsy();
      }
      expect(state.svgId).toBeTruthy();
    }
  });

  it('renders sliding images, dynamic cloth name/type bar, and availability pills on StateHeritageStrip', () => {
    render(
      <MemoryRouter>
        <StateHeritageStrip />
      </MemoryRouter>
    );

    expect(screen.getAllByText('Available Now').length).toBe(8);
    expect(screen.getByText('Rajputi Bridal Gotapatti Poshaak')).toBeTruthy();
    expect(screen.getByText('Women · Bridal Phere')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Next Rajasthan outfit' }));
    expect(screen.getByText('Jaipuri Shikari Bandhani Ghagra Choli')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'East' }));
    expect(screen.getAllByText('Not Available Yet').length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: 'South' }));
    expect(screen.getByText('Tamil Nadu')).toBeTruthy();
    expect(screen.queryByText('Rajasthan')).toBeNull();
  });

  it('renders unified flagship DB products by originState and live Add to Bag on HeritageAtlasPage', async () => {
    render(
      <MemoryRouter initialEntries={['/heritage?state=madhya-pradesh']}>
        <HeritageAtlasPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Chanderi Fabric (GI)')).toBeTruthy();
    expect(screen.getByText('Not Available for Now')).toBeTruthy();

    await waitFor(() => {
      expect(
        screen.getByText('Chanderi Tissue Anarkali Suit with Resham Threadwork')
      ).toBeTruthy();
      expect(screen.getByRole('button', { name: /Add to Bag/i })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /Add to Bag/i }));
    await waitFor(() => {
      expect(mockAddToCart).toHaveBeenCalledWith(
        302,
        1,
        undefined,
        expect.objectContaining({
          name: 'Chanderi Tissue Anarkali Suit with Resham Threadwork',
        })
      );
    });
  });
});
