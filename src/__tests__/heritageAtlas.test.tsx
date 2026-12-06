import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StateHeritageStrip } from '@/components/home/StateHeritageStrip';
import { HeritageAtlasPage } from '@/pages/Heritage/HeritageAtlasPage';
import { INDIAN_STATE_COUTURE } from '@/data/indianStateCouture';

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
  });

  it('guarantees at least 5 Women and 5 Men researched garments for every state', () => {
    expect(INDIAN_STATE_COUTURE.length).toBe(18);
    for (const state of INDIAN_STATE_COUTURE) {
      expect(state.womensWardrobe.length).toBeGreaterThanOrEqual(5);
      expect(state.mensWardrobe.length).toBeGreaterThanOrEqual(5);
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

  it('renders state-divided India map, right dossier, and state-specific 5+5 garments below', () => {
    render(
      <MemoryRouter initialEntries={['/heritage?state=madhya-pradesh']}>
        <HeritageAtlasPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Chanderi Fabric (GI)')).toBeTruthy();
    expect(screen.getByText('Maheshwari Narmada-Wave Reversible Saree')).toBeTruthy();
    expect(screen.getByText('Gwalior Scindia Royal Silk Bandhgala')).toBeTruthy();
    expect(screen.queryByText('Sualkuchi Golden Muga Silk Mekhela Chador')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Inspect Assam traditional attire' }));

    expect(screen.getByText('Muga Silk of Assam (GI)')).toBeTruthy();
    expect(screen.getByText('Sualkuchi Golden Muga Silk Mekhela Chador')).toBeTruthy();
    expect(screen.getByText('Golden Muga Silk Kurta, Suriya & Gamosa')).toBeTruthy();
    expect(screen.queryByText('Maheshwari Narmada-Wave Reversible Saree')).toBeNull();
  });
});
