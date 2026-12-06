import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { OccasionBentoLookbook } from '@/components/home/OccasionBentoLookbook';
import { QuickViewModal } from '@/components/common/QuickViewModal';
import { AppHeader } from '@/components/layout/AppHeader';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 1, username: 'priya', role: 'CUSTOMER' },
    isAuthenticated: true,
    logout: vi.fn(),
  }),
}));

vi.mock('@/context/CartContext', () => ({
  useCart: () => ({ cartCount: 2 }),
}));

vi.mock('@/context/WishlistContext', () => ({
  useWishlist: () => ({ wishlistCount: 1 }),
}));

describe('Quiet Luxury Couture UI Upgrades', () => {
  it('renders 4-card Editorial Occasion Bento Lookbook and triggers filter', () => {
    const onSelectLook = vi.fn();
    render(
      <MemoryRouter>
        <OccasionBentoLookbook onSelectLook={onSelectLook} />
      </MemoryRouter>
    );

    expect(screen.getByText('Bridal Trousseau')).toBeInTheDocument();
    expect(screen.getByText('Groom Baraat')).toBeInTheDocument();
    expect(screen.getByText('Festive Diwali')).toBeInTheDocument();
    expect(screen.getByText('Weaves of India — Heritage Atlas')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Groom Baraat'));
    expect(onSelectLook).toHaveBeenCalledWith({ audience: 'MEN', occasion: 'Bridal' });
  });

  it('opens Navbar Hover Mega-Menu on Women hover', () => {
    render(
      <MemoryRouter>
        <AppHeader />
      </MemoryRouter>
    );

    const womensBtn = screen.getByRole('button', { name: /Women's/i });
    fireEvent.mouseEnter(womensBtn);
    expect(screen.getByText("Women's Heritage Atelier")).toBeInTheDocument();
  });

  it('allows selecting Quick Size pills (S/M/L/XL/Bespoke) inside QuickViewModal', () => {
    const onAddToBag = vi.fn().mockResolvedValue(undefined);
    render(
      <MemoryRouter>
        <QuickViewModal
          product={{
            id: 1,
            name: 'Maharaja Ivory Sherwani',
            description: 'Handcrafted silk',
            price: 68500,
            stock: 5,
            categoryName: "Men's Royal Sherwanis",
            categoryId: 5,
            imageUrls: ['/images/couture/mens-sherwani-ivory.jpg'],
            audience: 'MEN',
          }}
          inCartQty={0}
          isWishlisted={false}
          isAlertTracked={false}
          onClose={vi.fn()}
          onAddToBag={onAddToBag}
          onToggleWishlist={vi.fn()}
          onOpenNotifyMe={vi.fn()}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Bespoke' }));
    fireEvent.click(screen.getByRole('button', { name: /Add 1 to Bag/i }));
    expect(onAddToBag).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1 }),
      1,
      expect.stringContaining('Size: Bespoke')
    );
  });

  it('renders MobileBottomNav on storefront and hides it on /admin routes', () => {
    render(
      <MemoryRouter initialEntries={['/customerhome']}>
        <MobileBottomNav />
      </MemoryRouter>
    );
    expect(screen.getByRole('navigation', { name: /Mobile Bottom Navigation/i })).toBeInTheDocument();
    expect(screen.getByText('Bag')).toBeInTheDocument();
    expect(screen.getByText('Wishlist')).toBeInTheDocument();

    cleanup();
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <MobileBottomNav />
      </MemoryRouter>
    );
    expect(screen.queryByRole('navigation', { name: /Mobile Bottom Navigation/i })).not.toBeInTheDocument();
  });
});
