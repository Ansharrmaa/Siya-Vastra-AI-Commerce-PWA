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
        stock: 16,
        categoryName: 'Heritage Sarees',
        categoryId: 1,
        imageUrls: ['/images/sarees/kanchipuram-rose.jpg'],
        originState: 'Madhya Pradesh',
      },
    ]);
  });

  it('guarantees 10 garments for completed states and 5 combined garments for remaining states', () => {
    expect(INDIAN_STATE_COUTURE.length).toBe(18);
    for (const state of INDIAN_STATE_COUTURE) {
      const total = state.womensWardrobe.length + state.mensWardrobe.length;
      if (state.id === 'rajasthan' || state.id === 'uttar-pradesh' || state.id === 'gujarat') {
        expect(total).toBe(10);
      } else {
        expect(total).toBe(5);
      }
      expect(state.svgId).toBeTruthy();
    }
  });

  it('filters homepage StateHeritageStrip by region', () => {
    render(
      <MemoryRouter>
        <StateHeritageStrip />
      </MemoryRouter>
    );

    expect(screen.getByText('Traditional Couture by')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'South' }));

    expect(screen.getByText('Tamil Nadu')).toBeTruthy();
    expect(screen.getByText('Kerala')).toBeTruthy();
    expect(screen.queryByText('Rajasthan')).toBeNull();
  });

  it('renders state-divided India map, right dossier, state-specific garments, and live Add to Bag', async () => {
    render(
      <MemoryRouter initialEntries={['/heritage?state=madhya-pradesh']}>
        <HeritageAtlasPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Chanderi Fabric (GI)')).toBeTruthy();
    expect(screen.getByText('Maheshwari Narmada-Wave Reversible Saree')).toBeTruthy();
    expect(screen.getByText('Chanderi Ashrafi-Buti Zari Kurta & Churidar')).toBeTruthy();
    expect(screen.queryByText('Sualkuchi Golden Muga Silk Mekhela Chador')).toBeNull();

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Add to Bag/i })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /Add to Bag/i }));
    await waitFor(() => {
      expect(mockAddToCart).toHaveBeenCalledWith(
        201,
        1,
        undefined,
        expect.objectContaining({ name: 'Maheshwari Narmada-Wave Reversible Saree' })
      );
    });

    fireEvent.click(screen.getByRole('button', { name: 'Inspect Assam traditional attire' }));
    expect(screen.getByText('Muga Silk of Assam (GI)')).toBeTruthy();
    expect(screen.getByText('Sualkuchi Golden Muga Silk Mekhela Chador')).toBeTruthy();
  });
});
