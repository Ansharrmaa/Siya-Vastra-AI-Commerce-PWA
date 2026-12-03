import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { NavbarSearch } from '@/components/layout/NavbarSearch';
import { productService, ProductDTO } from '@/services/productService';

vi.mock('@/services/productService', () => ({
  productService: {
    getProducts: vi.fn(),
  },
}));

const MOCK_RESULTS: ProductDTO[] = [
  {
    id: 15,
    name: 'Nizam Emerald Silk Achkan Sherwani Set',
    description: 'Emerald green raw silk Achkan jacket.',
    price: 54999,
    stock: 7,
    categoryName: "Men's Royal Sherwanis",
    categoryId: 7,
    imageUrls: ['/images/couture/mens-nizam-emerald-achkan.jpg'],
    audience: 'MEN',
    occasion: 'Wedding Guest',
    averageRating: 5.0,
    reviewCount: 1,
  },
];

describe('NavbarSearch Smart Command Popover', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    vi.mocked(productService.getProducts).mockResolvedValue(MOCK_RESULTS);
  });

  it('shows trending/quick jumps on focus, scopes by wardrobe, supports keyboard selection, and persists recent history', async () => {
    render(
      <MemoryRouter initialEntries={['/customerhome']}>
        <Routes>
          <Route path="/customerhome" element={<NavbarSearch variant="desktop" />} />
          <Route path="/products/:id" element={<div>Opened Product Detail</div>} />
        </Routes>
      </MemoryRouter>
    );

    const input = screen.getByLabelText('Search products');

    // Global "/" focuses navbar search & shows trending discovery
    fireEvent.keyDown(window, { key: '/' });
    expect(document.activeElement).toBe(input);
    expect(await screen.findByText('Trending Searches')).toBeTruthy();
    expect(screen.getByText('Quick Couture Jumps')).toBeTruthy();

    // Change wardrobe scope to Men
    const scopeSelect = screen.getByLabelText('Search wardrobe scope');
    fireEvent.change(scopeSelect, { target: { value: 'MEN' } });

    // Type query to fetch scoped autocomplete suggestions
    fireEvent.change(input, { target: { value: 'emerald sherwani' } });
    await waitFor(() => {
      expect(productService.getProducts).toHaveBeenCalledWith({
        q: 'emerald sherwani',
        audience: 'MEN',
      });
    });

    const listbox = await screen.findByRole('listbox', { name: 'Search suggestions' });
    expect(within(listbox).getByRole('option')).toBeTruthy();
    expect(screen.getByText(/₹54,999/)).toBeTruthy();

    // Keyboard ArrowDown -> Enter selects suggestion and opens product detail
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.submit(screen.getByRole('search', { name: /Search Siya Vastra catalog/i }));

    expect(await screen.findByText('Opened Product Detail')).toBeTruthy();
    expect(window.localStorage.getItem('siya_vastra_recent_searches')).toContain('emerald sherwani');
  });

  it('lets users remove individual recent searches and clear history cleanly', async () => {
    window.localStorage.setItem(
      'siya_vastra_recent_searches',
      JSON.stringify(['Banarasi Silk', 'Sherwani'])
    );

    render(
      <MemoryRouter initialEntries={['/customerhome']}>
        <NavbarSearch variant="desktop" />
      </MemoryRouter>
    );

    const input = screen.getByLabelText('Search products');
    fireEvent.focus(input);

    expect(await screen.findByText('Recent Searches')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Remove recent search Banarasi Silk' }));
    expect(screen.queryByRole('button', { name: 'Remove recent search Banarasi Silk' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Remove recent search Sherwani' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Clear History' }));
    expect(screen.queryByText('Recent Searches')).toBeNull();
  });
});
