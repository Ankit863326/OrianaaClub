import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, jest, test } from '@jest/globals';
import LuxuryCursor from './LuxuryCursor.jsx';

describe('LuxuryCursor', () => {
  const originalMatchMedia = window.matchMedia;

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  test('renders the PNG emblem cursor on fine-pointer devices and tracks pointer states', () => {
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: query === '(hover: hover) and (pointer: fine)',
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }));

    const { container } = render(
      <div>
        <LuxuryCursor />
        <button type="button">Explore</button>
        <input type="text" aria-label="Guest name" />
      </div>,
    );

    const root = container.querySelector('.orianaa-cursor-root');
    const core = container.querySelector('.orianaa-cursor-core');
    const image = container.querySelector('.orianaa-cursor-image');

    expect(root).toBeInTheDocument();
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src');
    expect(container.querySelector('.orianaa-cursor-monogram')).not.toBeInTheDocument();

    fireEvent.mouseMove(document.body, { clientX: 120, clientY: 240 });
    expect(root).toHaveStyle({ opacity: '1' });
    expect(core.style.transform).toBe('translate3d(120px, 240px, 0)');

    const button = screen.getByRole('button', { name: 'Explore' });
    fireEvent.mouseMove(button, { clientX: 150, clientY: 260 });
    expect(core).toHaveClass('is-hovering');

    fireEvent.mouseDown(button, { clientX: 150, clientY: 260 });
    expect(core).toHaveClass('is-clicking');

    fireEvent.mouseUp(button, { clientX: 150, clientY: 260 });
    expect(core).toHaveClass('is-hovering');

    const input = screen.getByLabelText('Guest name');
    fireEvent.mouseMove(input, { clientX: 200, clientY: 300 });
    expect(core).toHaveClass('is-text');

    fireEvent.mouseLeave(document);
    expect(root).toHaveStyle({ opacity: '0' });
  });

  test('does not render on non-fine-pointer devices', () => {
    window.matchMedia = jest.fn().mockImplementation(() => ({
      matches: false,
      media: '',
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }));

    const { container } = render(<LuxuryCursor />);
    expect(container.querySelector('.orianaa-cursor-root')).not.toBeInTheDocument();
  });
});
