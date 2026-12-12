import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import SitePreloader, {
  PRELOAD_DISPLAY_DURATION_MS,
  PRELOAD_EXIT_DURATION_MS,
} from './SitePreloader.jsx';

describe('SitePreloader', () => {
  const originalMatchMedia = window.matchMedia;

  beforeEach(() => {
    jest.useFakeTimers();
    window.matchMedia = jest.fn().mockImplementation(() => ({
      matches: false,
      media: '',
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }));
  });

  afterEach(() => {
    jest.useRealTimers();
    window.matchMedia = originalMatchMedia;
  });

  test('renders the original logo and completes preloading in about 3 seconds', () => {
    render(<SitePreloader />);

    const status = screen.getByRole('status');
    const logo = screen.getByAltText('Orianaa Prestige Club');

    expect(status).toBeInTheDocument();
    expect(status).not.toHaveClass('site-preloader--exiting');
    expect(logo).toHaveAttribute('src');
    expect(PRELOAD_DISPLAY_DURATION_MS + PRELOAD_EXIT_DURATION_MS).toBe(3000);

    act(() => {
      jest.advanceTimersByTime(PRELOAD_DISPLAY_DURATION_MS - 100);
    });
    expect(screen.getByRole('status')).not.toHaveClass('site-preloader--exiting');

    act(() => {
      jest.advanceTimersByTime(100);
    });
    expect(screen.getByRole('status')).toHaveClass('site-preloader--exiting');

    act(() => {
      jest.advanceTimersByTime(PRELOAD_EXIT_DURATION_MS);
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  test('does not render when prefers-reduced-motion is enabled', () => {
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }));

    render(<SitePreloader />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
