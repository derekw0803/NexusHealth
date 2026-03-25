import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ChatWidget } from './ChatWidget';

// Mock fetch to prevent actual API calls in tests
vi.stubGlobal('fetch', vi.fn());

describe('ChatWidget', () => {
  it('renders the floating action button', () => {
    const { container } = render(<ChatWidget />);
    expect(container).toMatchSnapshot();
  });

  it('shows the NexusAI FAB button by default', () => {
    const { container } = render(<ChatWidget />);
    const fab = container.querySelector('.nai-fab');
    expect(fab).not.toBeNull();
    expect(fab?.getAttribute('aria-label')).toBe('Open NexusAI Chat');
  });
});
