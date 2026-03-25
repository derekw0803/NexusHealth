import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Spinner } from './Spinner';

describe('Spinner', () => {
  it('renders default spinner', () => {
    const { container } = render(<Spinner />);
    expect(container).toMatchSnapshot();
  });

  it('renders small spinner', () => {
    const { container } = render(<Spinner size="sm" />);
    expect(container).toMatchSnapshot();
  });

  it('renders large spinner', () => {
    const { container } = render(<Spinner size="lg" />);
    expect(container).toMatchSnapshot();
  });

  it('has accessible role and label', () => {
    const { container } = render(<Spinner label="Sending…" />);
    const el = container.querySelector('[role="status"]');
    expect(el).not.toBeNull();
    expect(el?.getAttribute('aria-label')).toBe('Sending…');
  });
});
