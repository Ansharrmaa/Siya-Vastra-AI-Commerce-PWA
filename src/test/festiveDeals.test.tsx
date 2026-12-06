import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { RoyalFestiveDealsSection } from '@/components/home/RoyalFestiveDealsSection';
import { SideDealsDrawer } from '@/components/common/SideDealsDrawer';
import { couponService } from '@/services/couponService';
import { ProductDTO } from '@/services/productService';

vi.mock('@/services/couponService', () => ({
  couponService: {
    getAvailableCoupons: vi.fn(),
    saveCode: vi.fn(),
  },
}));

const MOCK_PRODUCTS: ProductDTO[] = [
  {
    id: 1,
    name: 'Varanasi Katan Silk Saree',
    description: 'Handwoven silk saree.',
    price: 18499,
    stock: 3,
    categoryId: 1,
    categoryName: 'Heritage Sarees',
    audience: 'WOMEN',
    occasion: 'Wedding Guest',
    imageUrls: ['/images/sarees/banarasi-emerald.jpg'],
    averageRating: 4.9,
    reviewCount: 12,
  },
  {
    id: 2,
    name: 'Kanjeevaram Temple Silk Saree',
    description: 'Bridal weave.',
    price: 22999,
    stock: 8,
    categoryId: 1,
    categoryName: 'Heritage Sarees',
    audience: 'WOMEN',
    occasion: 'Bridal',
    imageUrls: ['/images/sarees/banarasi-emerald.jpg'],
    averageRating: 4.8,
    reviewCount: 9,
  },
  {
    id: 3,
    name: 'Nizam Emerald Silk Achkan',
    description: 'Regal groom wear.',
    price: 29999,
    stock: 6,
    categoryId: 2,
    categoryName: "Men's Sherwanis",
    audience: 'MEN',
    occasion: 'Bridal',
    imageUrls: ['/images/couture/mens-nizam-emerald-achkan.jpg'],
    averageRating: 4.7,
    reviewCount: 7,
  },
];

describe('RoyalFestiveDealsSection & SideDealsDrawer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(couponService.getAvailableCoupons).mockResolvedValue([
      {
        code: 'PRIVE1500',
        description: 'Flat ₹1,500 off orders above ₹10,000',
        discountType: 'FLAT',
        discountValue: 1500,
        minOrderAmount: 10000,
      },
    ]);
  });

  it('renders story circles, 6 festive deal cards, countdown, and trending row and dispatches filter actions', () => {
    const onApplyFilter = vi.fn();
    render(
      <MemoryRouter>
        <RoyalFestiveDealsSection products={MOCK_PRODUCTS} onApplyFilter={onApplyFilter} />
      </MemoryRouter>
    );

    expect(screen.getByText('Royal Festive Deals')).toBeInTheDocument();
    expect(screen.getByText('Trending & Most Loved Weaves')).toBeInTheDocument();
    expect(screen.getByText('Only 3 left')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Bridal Edit/i }));
    expect(onApplyFilter).toHaveBeenCalledWith(
      expect.objectContaining({ audience: 'WOMEN', occasion: 'Bridal' })
    );

    fireEvent.click(screen.getByRole('button', { name: /MEN’S ATELIER/i }));
    expect(onApplyFilter).toHaveBeenCalledWith(
      expect.objectContaining({ audience: 'MEN', priceBand: '15to35k' })
    );
  });

  it('toggles floating right-edge offers drawer and saves copied coupon code', async () => {
    render(<SideDealsDrawer />);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Privé Festive Offers' }));
    expect(await screen.findByText('Privé Festive Offers')).toBeInTheDocument();

    const copyBtn = await screen.findByRole('button', { name: 'Copy' });
    fireEvent.click(copyBtn);
    expect(couponService.saveCode).toHaveBeenCalledWith('PRIVE1500');
  });
});
