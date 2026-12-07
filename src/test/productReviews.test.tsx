import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, BrowserRouter } from 'react-router-dom';
import { ProductDetailPage } from '@/pages/Products/ProductDetailPage';
import { CollectionsPage } from '@/pages/Collections/CollectionsPage';
import { productService, ProductDTO, ProductReviewsSummaryDTO } from '@/services/productService';

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 42,
      username: 'ananya_patron',
      email: 'ananya@example.com',
      fullName: 'Ananya Sharma',
      role: 'CUSTOMER',
    },
    isAuthenticated: true,
    isLoading: false,
    logout: vi.fn(),
  }),
}));

vi.mock('@/context/CartContext', () => ({
  useCart: () => ({
    cartCount: 0,
    itemQuantities: {},
    addToCart: vi.fn().mockResolvedValue(undefined),
    updateCartQuantity: vi.fn(),
    refreshCartCount: vi.fn().mockResolvedValue(undefined),
    openMiniBag: vi.fn(),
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
    getCategories: vi.fn().mockResolvedValue([{ id: 1, name: 'Heritage Sarees' }]),
    getProducts: vi.fn(),
    getProductById: vi.fn(),
    getProductReviews: vi.fn(),
    submitProductReview: vi.fn(),
    deleteProductReview: vi.fn(),
  },
}));

const SAMPLE_PRODUCT: ProductDTO = {
  id: 5,
  name: 'Royal Emerald Banarasi Katan Silk Saree',
  description: 'Pure Varanasi mulberry silk handwoven weave.',
  price: 34999,
  stock: 10,
  categoryName: 'Heritage Sarees',
  categoryId: 1,
  imageUrls: ['/images/sarees/banarasi-emerald.jpg'],
  audience: 'WOMEN',
  occasion: 'Festive & Diwali',
  averageRating: 4.5,
  reviewCount: 2,
};

const INITIAL_SUMMARY: ProductReviewsSummaryDTO = {
  averageRating: 4.5,
  reviewCount: 2,
  verifiedCount: 1,
  currentUserPurchased: true,
  currentUserReview: null,
  ratingBreakdown: { 5: 1, 4: 1, 3: 0, 2: 0, 1: 0 },
  reviews: [
    {
      id: 101,
      authorName: 'Meera Nair',
      rating: 5,
      title: 'Exquisite emerald drape',
      comment: 'Pure kadwa zari glows in natural light.',
      verifiedPurchase: true,
      createdAt: '2026-12-01T10:00:00Z',
      canDelete: false,
    },
    {
      id: 102,
      authorName: 'Rohan Mehta',
      rating: 4,
      title: 'Lovely gift',
      comment: 'Rich texture and authentic packaging.',
      verifiedPurchase: false,
      createdAt: '2026-11-30T09:00:00Z',
      canDelete: false,
    },
  ],
};

describe('Product Reviews & Ratings Feature', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(productService.getProductById).mockResolvedValue(SAMPLE_PRODUCT);
    vi.mocked(productService.getProducts).mockResolvedValue([SAMPLE_PRODUCT]);
    vi.mocked(productService.getProductReviews).mockResolvedValue(INITIAL_SUMMARY);
  });

  it('renders rating distribution, Verified Buyer filters, publishes and deletes patron reviews', async () => {
    const afterSubmitSummary: ProductReviewsSummaryDTO = {
      averageRating: 4.7,
      reviewCount: 3,
      verifiedCount: 2,
      currentUserPurchased: true,
      currentUserReview: {
        id: 103,
        authorName: 'Ananya Sharma',
        rating: 5,
        title: 'Breathtaking craftsmanship',
        comment: 'Soft Katan weave with luminous pallu details.',
        verifiedPurchase: true,
        createdAt: '2026-12-03T10:00:00Z',
        canDelete: true,
      },
      ratingBreakdown: { 5: 2, 4: 1, 3: 0, 2: 0, 1: 0 },
      reviews: [
        {
          id: 103,
          authorName: 'Ananya Sharma',
          rating: 5,
          title: 'Breathtaking craftsmanship',
          comment: 'Soft Katan weave with luminous pallu details.',
          verifiedPurchase: true,
          createdAt: '2026-12-03T10:00:00Z',
          canDelete: true,
        },
        ...INITIAL_SUMMARY.reviews,
      ],
    };

    vi.mocked(productService.submitProductReview).mockResolvedValue(afterSubmitSummary);
    vi.mocked(productService.deleteProductReview).mockResolvedValue(INITIAL_SUMMARY);

    render(
      <MemoryRouter initialEntries={['/products/5']}>
        <Routes>
          <Route path="/products/:id" element={<ProductDetailPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Reviews & Star Ratings')).toBeTruthy();
      expect(screen.getByText('Meera Nair')).toBeTruthy();
      expect(screen.getByText('Rohan Mehta')).toBeTruthy();
    });

    // Verified Buyers filter hides unverified review
    fireEvent.click(screen.getByRole('button', { name: /Verified Buyers \(1\)/i }));
    expect(screen.getByText('Meera Nair')).toBeTruthy();
    expect(screen.queryByText('Rohan Mehta')).toBeNull();

    // Reset filter and filter by 4-star bar
    fireEvent.click(screen.getByRole('button', { name: /All \(2\)/i }));
    fireEvent.click(screen.getByRole('button', { name: /Filter 4 star reviews/i }));
    expect(screen.getByText('Rohan Mehta')).toBeTruthy();
    expect(screen.queryByText('Meera Nair')).toBeNull();

    // Publish new review
    fireEvent.change(screen.getByPlaceholderText(/Headline/i), {
      target: { value: 'Breathtaking craftsmanship' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Share how the silk texture/i), {
      target: { value: 'Soft Katan weave with luminous pallu details.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Publish Review/i }));

    await waitFor(() => {
      expect(productService.submitProductReview).toHaveBeenCalledWith(5, {
        rating: 5,
        title: 'Breathtaking craftsmanship',
        comment: 'Soft Katan weave with luminous pallu details.',
      });
    });

    fireEvent.click(screen.getByRole('button', { name: /All \(3\)/i }));
    await waitFor(() => {
      expect(screen.getByText('Ananya Sharma')).toBeTruthy();
      expect(screen.getByRole('button', { name: /Update Review/i })).toBeTruthy();
    });

    // Delete own review
    fireEvent.click(screen.getByRole('button', { name: /Delete review/i }));
    await waitFor(() => {
      expect(productService.deleteProductReview).toHaveBeenCalledWith(5, 103);
    });
  });

  it('displays product card star badge and supports Top Rated sort tab on CollectionsPage', async () => {
    render(
      <BrowserRouter>
        <CollectionsPage />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByLabelText(/Rated 4\.5 out of 5 across 2 reviews/i)).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('tab', { name: /Top Rated/i }));
    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenCalledWith(
        expect.objectContaining({ sort: 'top_rated' })
      );
    });
  });
});
