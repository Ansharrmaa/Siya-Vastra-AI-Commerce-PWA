import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Link, Routes, Route } from 'react-router-dom';
import { BrandLogo } from '@/components/common/BrandLogo';
import { ScrollToTop } from '@/components/common/ScrollToTop';

describe('BrandLogo & ScrollToTop Navigation', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders custom SV luxury monogram crest with unique gradient IDs in light and dark variants', () => {
    const { container } = render(
      <>
        <BrandLogo variant="light" />
        <BrandLogo variant="dark" />
      </>
    );

    expect(screen.getAllByText('SV')).toHaveLength(2);
    expect(screen.getAllByText(/Haute Couture & Heritage/i)).toHaveLength(2);

    const gradientIds = Array.from(container.querySelectorAll('linearGradient')).map((el) =>
      el.getAttribute('id')
    );
    expect(new Set(gradientIds).size).toBe(gradientIds.length);
  });

  it('scrolls window back to top when navigating from home catalog to a product page', () => {
    const scrollSpy = vi.fn();
    window.scrollTo = scrollSpy;

    render(
      <MemoryRouter initialEntries={['/']}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Link to="/products/28">Open Creation</Link>} />
          <Route path="/products/:id" element={<div>Product 28 View</div>} />
        </Routes>
      </MemoryRouter>
    );

    scrollSpy.mockClear();
    fireEvent.click(screen.getByRole('link', { name: 'Open Creation' }));

    expect(screen.getByText('Product 28 View')).toBeTruthy();
    expect(scrollSpy).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' });
  });
});
