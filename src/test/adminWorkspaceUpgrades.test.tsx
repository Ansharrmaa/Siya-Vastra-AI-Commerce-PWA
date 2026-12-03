import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminDashboardPage } from '@/pages/Admin/AdminDashboardPage';
import { adminService } from '@/services/adminService';
import { productService } from '@/services/productService';
import { supportService } from '@/services/supportService';

const MOCK_ADMIN_USER = {
  id: 1,
  username: 'admin',
  email: 'admin@siyavastra.com',
  role: 'ADMIN' as const,
  active: true,
};
const MOCK_LOGOUT = vi.fn();

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    user: MOCK_ADMIN_USER,
    isAuthenticated: true,
    isLoading: false,
    logout: MOCK_LOGOUT,
  }),
}));

vi.mock('@/services/adminService', () => ({
  adminService: {
    getDashboardStats: vi.fn(),
    getOverallReport: vi.fn(),
    getDailyReport: vi.fn(),
    getMonthlyReport: vi.fn(),
    getYearlyReport: vi.fn(),
    getTimeSeriesReport: vi.fn(),
    getOrders: vi.fn(),
    getProducts: vi.fn(),
    getLowStockProducts: vi.fn(),
    addProduct: vi.fn(),
    updateProduct: vi.fn(),
    uploadProductImage: vi.fn(),
    deleteProduct: vi.fn(),
    updateOrderFulfillment: vi.fn(),
    getUserById: vi.fn(),
    modifyUser: vi.fn(),
  },
}));

vi.mock('@/services/productService', () => ({
  productService: {
    getCategories: vi.fn(),
  },
}));

vi.mock('@/services/supportService', () => ({
  supportService: {
    getAdminTickets: vi.fn(),
    replyToTicket: vi.fn(),
  },
}));

const MOCK_PRODUCTS = [
  {
    id: 1,
    name: 'Royal Emerald Banarasi Saree',
    description: 'Handwoven Katan silk drape.',
    price: 34999,
    stock: 3,
    categoryName: 'Heritage Sarees',
    categoryId: 1,
    audience: 'WOMEN',
    occasion: 'Bridal',
    imageUrls: ['/images/sarees/emerald.jpg', '/images/sarees/emerald-detail.jpg'],
  },
  {
    id: 2,
    name: 'Nizam Velvet Bandhgala Jacket',
    description: 'Hand-embroidered silk velvet bandhgala.',
    price: 54999,
    stock: 12,
    categoryName: "Men's Royal Sherwanis",
    categoryId: 7,
    audience: 'MEN',
    occasion: 'Wedding Guest',
    imageUrls: ['/images/couture/bandhgala.jpg'],
  },
];

describe('Admin Dashboard Workspace Upgrades', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(adminService.getDashboardStats).mockResolvedValue({
      totalUsers: 18,
      totalProducts: 2,
      status: 'System Operational',
    });
    vi.mocked(adminService.getOverallReport).mockResolvedValue({
      periodType: 'OVERALL',
      periodLabel: 'All Time',
      totalOrders: 12,
      totalRevenue: 506833,
      totalItemsSold: 18,
      hasSales: true,
      categorySales: [
        { categoryName: 'Heritage Sarees', itemsSold: 11, categoryRevenue: 320000 },
        { categoryName: "Men's Royal Sherwanis", itemsSold: 7, categoryRevenue: 186833 },
      ],
    });
    vi.mocked(adminService.getDailyReport).mockResolvedValue({
      periodType: 'DAILY',
      periodLabel: '2026-12-03',
      totalOrders: 2,
      totalRevenue: 89998,
      totalItemsSold: 2,
      hasSales: true,
      categorySales: [{ categoryName: 'Heritage Sarees', itemsSold: 2, categoryRevenue: 89998 }],
    });
    vi.mocked(adminService.getTimeSeriesReport).mockResolvedValue({
      periodType: 'OVERALL',
      periodLabel: 'All-Time Realized Trend',
      totalRevenue: 506833,
      averageOrderValue: 42236,
      successOrders: 12,
      failedOrders: 2,
      cancelledOrders: 1,
      pendingOrders: 0,
      totalAttemptedOrders: 15,
      conversionRatePct: 80.0,
      points: [
        { label: '28 Nov', revenue: 65000, orderCount: 2, itemsSold: 2 },
        { label: '01 Dec', revenue: 180000, orderCount: 4, itemsSold: 6 },
        { label: '03 Dec', revenue: 261833, orderCount: 6, itemsSold: 10 },
      ],
    });
    vi.mocked(productService.getCategories).mockResolvedValue([
      { id: 1, name: 'Heritage Sarees' },
      { id: 7, name: "Men's Royal Sherwanis" },
    ]);
    vi.mocked(adminService.getProducts).mockResolvedValue(MOCK_PRODUCTS);
    vi.mocked(adminService.getLowStockProducts).mockResolvedValue([MOCK_PRODUCTS[0]]);
    vi.mocked(adminService.getOrders).mockResolvedValue([
      {
        orderNumber: 'ORD-9001',
        status: 'SUCCESS',
        fulfillmentStatus: 'CONFIRMED',
        subtotal: 54999,
        shippingFee: 0,
        totalAmount: 54999,
        currency: 'INR',
        shippingName: 'Aarav Singh',
        shippingPhone: '9876543210',
        addressLine1: '10 Atelier Lane',
        city: 'Jaipur',
        state: 'Rajasthan',
        postalCode: '302001',
        country: 'India',
        retryCount: 0,
        maxRetries: 5,
        expiresAt: '2026-12-03T12:00:00Z',
        createdAt: '2026-12-03T10:00:00Z',
        items: [],
      },
    ]);
    vi.mocked(supportService.getAdminTickets).mockResolvedValue([]);
    vi.mocked(adminService.updateProduct).mockImplementation(async (id, payload) => ({
      id,
      name: payload.name,
      description: payload.description,
      price: payload.price,
      stock: payload.stock,
      categoryName: payload.category || 'Heritage Sarees',
      categoryId: payload.categoryId || 1,
      audience: payload.audience,
      occasion: payload.occasion,
      imageUrls: payload.imageUrls || ['/images/sarees/emerald.jpg'],
    }));
    vi.mocked(adminService.addProduct).mockResolvedValue({
      id: 99,
      name: 'Multi Gallery Saree',
      description: 'Gold zari silk couture drape.',
      price: 42000,
      stock: 9,
      categoryName: 'Heritage Sarees',
      categoryId: 1,
      audience: 'WOMEN',
      occasion: 'Festive & Diwali',
      imageUrls: ['https://example.com/1.jpg', 'https://example.com/2.jpg'],
    });
  });

  it('displays live DB time-series metrics (AOV & conversion) and switches cleanly to Inventory workspace', async () => {
    render(
      <MemoryRouter>
        <AdminDashboardPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Revenue Time-Series Analytics')).toBeInTheDocument();
    expect(screen.getByText('₹42,236')).toBeInTheDocument();
    expect(screen.getByText('12 (80%)')).toBeInTheDocument();

    // Switch chart period to DAILY
    fireEvent.click(screen.getByRole('button', { name: 'DAILY' }));
    await waitFor(() => {
      expect(adminService.getTimeSeriesReport).toHaveBeenCalledWith('DAILY');
    });

    // Switch to Inventory workspace tab (instead of modal-heavy navigation)
    fireEvent.click(screen.getAllByRole('button', { name: /Inventory & Catalog/i })[0]);

    expect(await screen.findByText('Catalog Inventory & Merchandising')).toBeInTheDocument();
    expect(screen.getByText('Royal Emerald Banarasi Saree')).toBeInTheDocument();
    expect(screen.getByText('Nizam Velvet Bandhgala Jacket')).toBeInTheDocument();

    // Filter by MEN audience pill
    fireEvent.click(screen.getByRole('button', { name: 'MEN' }));
    expect(screen.queryByText('Royal Emerald Banarasi Saree')).toBeNull();
    expect(screen.getByText('Nizam Velvet Bandhgala Jacket')).toBeInTheDocument();

    // Reset filters and test inline stock +5 adjust without opening modal
    fireEvent.click(screen.getByRole('button', { name: 'Reset Filters' }));
    const plusFiveBtns = screen.getAllByTitle('Quick Restock +5');
    fireEvent.click(plusFiveBtns[0]);
    await waitFor(() => {
      expect(adminService.updateProduct).toHaveBeenCalledWith(
        1,
        expect.objectContaining({ stock: 8 })
      );
    });
  });

  it('supports Order Fulfillment workspace search & Add Product multi-image + audience/occasion', async () => {
    render(
      <MemoryRouter>
        <AdminDashboardPage />
      </MemoryRouter>
    );

    expect(await screen.findByText('Revenue Time-Series Analytics')).toBeInTheDocument();

    // Switch to Orders Workspace
    fireEvent.click(screen.getAllByRole('button', { name: /Order Fulfillment/i })[0]);
    expect(await screen.findByText('Orders & Fulfillment Workspace')).toBeInTheDocument();
    expect(screen.getByText('#ORD-9001')).toBeInTheDocument();

    // Open Add Couture Product modal and fill multi-image + audience + occasion
    fireEvent.click(screen.getByRole('button', { name: /Add Couture Product/i }));
    expect(await screen.findByText('Add New Couture Product')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('e.g. Banarasi Gold Zari Silk Saree'), {
      target: { value: 'Multi Gallery Saree' },
    });
    fireEvent.change(screen.getByPlaceholderText('Craftsmanship and fabric details...'), {
      target: { value: 'Gold zari silk couture drape.' },
    });
    fireEvent.change(screen.getByPlaceholderText('14999.00'), {
      target: { value: '42000' },
    });
    fireEvent.change(screen.getByPlaceholderText('10'), {
      target: { value: '9' },
    });
    fireEvent.change(screen.getByPlaceholderText('Select or enter category name'), {
      target: { value: 'Heritage Sarees' },
    });
    fireEvent.change(screen.getByLabelText('Add product audience'), {
      target: { value: 'WOMEN' },
    });
    fireEvent.change(screen.getByLabelText('Add product occasion'), {
      target: { value: 'Festive & Diwali' },
    });

    const urlInput = screen.getByLabelText('Add product image URL');
    fireEvent.change(urlInput, { target: { value: 'https://example.com/1.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: /Add URL/i }));
    fireEvent.change(urlInput, { target: { value: 'https://example.com/2.jpg' } });
    fireEvent.click(screen.getByRole('button', { name: /Add URL/i }));

    const submitBtn = screen
      .getAllByRole('button', { name: 'Add Couture Product' })
      .find((el) => el.getAttribute('type') === 'submit');
    expect(submitBtn).toBeDefined();
    fireEvent.click(submitBtn!);
    await waitFor(() => {
      expect(adminService.addProduct).toHaveBeenCalledWith(
        expect.objectContaining({
          audience: 'WOMEN',
          occasion: 'Festive & Diwali',
          imageUrls: ['https://example.com/1.jpg', 'https://example.com/2.jpg'],
        })
      );
    });
  });
});
