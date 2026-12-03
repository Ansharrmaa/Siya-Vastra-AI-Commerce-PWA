import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ConciergeChatWidget } from '@/components/common/ConciergeChatWidget';
import { chatService } from '@/services/chatService';

vi.mock('@/services/chatService', () => ({
  chatService: {
    getStatus: vi.fn(),
    ask: vi.fn(),
  },
}));

describe('ConciergeChatWidget AI Assistant', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(chatService.ask).mockResolvedValue({
      reply: 'Here are curated Banarasi drapes matching your budget.',
      mode: 'hf-rag-space',
      sources: ['product-1'],
      products: [
        {
          id: 1,
          name: 'Royal Emerald Banarasi Katan Silk Saree',
          price: 34999,
          stock: 10,
          categoryName: 'Heritage Sarees',
          imageUrl: '/images/sarees/banarasi.jpg',
          url: '/products/1',
        },
      ],
    });
  });

  it('opens drawer on storefront, sends starter/custom prompts, and renders clickable product recommendations', async () => {
    render(
      <MemoryRouter initialEntries={['/customerhome']}>
        <Routes>
          <Route path="/customerhome" element={<ConciergeChatWidget />} />
          <Route path="/products/:id" element={<div>Product Detail Loaded</div>} />
        </Routes>
      </MemoryRouter>
    );

    const launcher = screen.getByRole('button', { name: 'Open Siya Vastra AI Concierge' });
    fireEvent.click(launcher);

    expect(await screen.findByText('Atelier AI Concierge')).toBeInTheDocument();

    // Click starter prompt chip
    fireEvent.click(screen.getByRole('button', { name: 'Banarasi sarees under ₹40,000' }));

    await waitFor(() => {
      expect(chatService.ask).toHaveBeenCalledWith('Banarasi sarees under ₹40,000', []);
    });

    expect(
      await screen.findByText('Here are curated Banarasi drapes matching your budget.')
    ).toBeInTheDocument();

    const productLink = await screen.findByRole('link', {
      name: /Royal Emerald Banarasi Katan Silk Saree/i,
    });
    expect(productLink.getAttribute('href')).toBe('/products/1');

    fireEvent.click(productLink);
    expect(await screen.findByText('Product Detail Loaded')).toBeInTheDocument();
  });

  it('hides widget launcher on Admin routes', () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <ConciergeChatWidget />
      </MemoryRouter>
    );

    expect(screen.queryByRole('button', { name: 'Open Siya Vastra AI Concierge' })).toBeNull();
  });
});
