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

describe('ConciergeChatWidget AI Assistant (Siya)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(chatService.getStatus).mockResolvedValue({
      ready: true,
      spaceConfigured: false,
      hfRouterConfigured: true,
      mode: 'hf-router-rag',
    });
    vi.mocked(chatService.ask).mockResolvedValue({
      reply: 'Here are curated Banarasi drapes matching your budget.',
      mode: 'hf-router-rag',
      sources: ['catalog-db'],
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

    const launcher = screen.getByRole('button', { name: 'Open Siya AI Stylist' });
    fireEvent.click(launcher);

    expect(await screen.findByText('Siya')).toBeInTheDocument();
    expect(await screen.findByText('Live Gemini RAG · Online')).toBeInTheDocument();

    // Click starter prompt chip
    fireEvent.click(screen.getByRole('button', { name: 'Bridal sarees under ₹30,000' }));

    await waitFor(() => {
      expect(chatService.ask).toHaveBeenCalledWith('Bridal sarees under ₹30,000', []);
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

    expect(screen.queryByRole('button', { name: 'Open Siya AI Stylist' })).toBeNull();
  });
});
