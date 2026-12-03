import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { HeroShowcaseCarousel } from '@/components/common/HeroShowcaseCarousel';

describe('HeroShowcaseCarousel Auto-Slideshow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('automatically cycles through Deal of the Day, Festival Sale, and New Collection', () => {
    const onAction = vi.fn();
    render(<HeroShowcaseCarousel autoAdvanceMs={3000} onSelectSlideAction={onAction} />);

    expect(screen.getByText('Royal Emerald Banarasi Katan Silk')).toBeInTheDocument();
    expect(screen.getByText('Code: SILK10 · Extra 10% Off')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText('Handwoven Silk Drapes, Bundis & Kani Shawls')).toBeInTheDocument();
    expect(screen.getByText('Up to 15% Off · Code FESTIVE15')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText('Zardozi Sherwanis & Rosewood Bridal Silks')).toBeInTheDocument();
    expect(screen.getByText('2026 Men & Women Drop')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText('Royal Emerald Banarasi Katan Silk')).toBeInTheDocument();
  });

  it('pauses on hover and triggers slide action when CTA or indicator pills are clicked', () => {
    const onAction = vi.fn();
    render(<HeroShowcaseCarousel autoAdvanceMs={2000} onSelectSlideAction={onAction} />);

    const carousel = screen.getByRole('region', {
      name: /Featured promotions: Deal of the Day/i,
    });
    fireEvent.mouseEnter(carousel);
    act(() => {
      vi.advanceTimersByTime(4500);
    });
    // Still on Slide 1 while hovered
    expect(screen.getByText('Royal Emerald Banarasi Katan Silk')).toBeInTheDocument();

    fireEvent.mouseLeave(carousel);
    fireEvent.click(screen.getByRole('button', { name: 'Show Festival Sale slide' }));
    expect(screen.getByText('Handwoven Silk Drapes, Bundis & Kani Shawls')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Explore Festival Sale/i }));
    expect(onAction).toHaveBeenCalledWith('FESTIVAL');

    fireEvent.click(screen.getByRole('button', { name: 'Show New Collection slide' }));
    fireEvent.click(screen.getByRole('button', { name: /Explore New Collection/i }));
    expect(onAction).toHaveBeenCalledWith('NEW_COLLECTION');
  });
});
