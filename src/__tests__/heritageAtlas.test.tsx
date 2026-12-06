import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StateHeritageStrip } from '@/components/home/StateHeritageStrip';
import { HeritageAtlasPage } from '@/pages/Heritage/HeritageAtlasPage';

const mockGetProducts = vi.fn();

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
    addToCart: vi.fn(),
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
    mockGetProducts.mockResolvedValue([
      {
        id: 5,
        name: 'Royal Emerald Banarasi Katan Silk Saree',
        description: 'Pure mulberry Katan silk handwoven in Varanasi.',
        price: 34999,
        stock: 15,
        categoryName: 'Heritage Sarees',
        categoryId: 1,
        imageUrls: ['/images/sarees/banarasi-emerald.jpg'],
        averageRating: 4.9,
        reviewCount: 12,
      },
      {
        id: 8,
        name: 'Assamese Muga Golden Tissue Heritage Saree',
        description: 'GI-tagged Assamese Muga gold silk.',
        price: 36499,
        stock: 14,
        categoryName: 'Heritage Sarees',
        categoryId: 1,
        imageUrls: ['/images/sarees/muga-gold.jpg'],
        averageRating: 4.8,
        reviewCount: 7,
      },
    ]);
  });

  it('filters homepage StateHeritageStrip by region and links to /heritage', () => {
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

  it('renders HeritageAtlasPage, switches state dossier, and matches live catalog creations', async () => {
    render(
      <MemoryRouter initialEntries={['/heritage?state=rajasthan']}>
        <HeritageAtlasPage />
      </MemoryRouter>
    );

    expect(screen.getByText(/Rajasthan/i, { selector: 'h2' })).toBeTruthy();
    expect(screen.getByText('Kota Doria (GI)')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Inspect Assam traditional attire' }));

    await waitFor(() => {
      expect(screen.getByText('Muga Silk of Assam (GI)')).toBeTruthy();
      expect(screen.getByText('Assamese Muga Golden Tissue Heritage Saree')).toBeTruthy();
    });
  });
});
