import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SaleLivePoster } from '@/components/home/SaleLivePoster';

describe('SaleLivePoster', () => {
  it('renders Siya Vastra SALE IS LIVE poster and triggers Shop Now / audience CTAs', () => {
    const onShopNow = vi.fn();
    render(<SaleLivePoster onShopNow={onShopNow} />);

    expect(screen.getByText('SALE IS LIVE')).toBeInTheDocument();
    expect(screen.getByText('PRIVE1500')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Shop Now/i }));
    expect(onShopNow).toHaveBeenCalledWith('ALL');

    fireEvent.click(screen.getByRole('button', { name: /^Women's$/i }));
    expect(onShopNow).toHaveBeenCalledWith('WOMEN');

    fireEvent.click(screen.getByRole('button', { name: /^Men's$/i }));
    expect(onShopNow).toHaveBeenCalledWith('MEN');
  });
});
