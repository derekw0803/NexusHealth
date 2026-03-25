import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Card } from './Card';

describe('Card', () => {
  it('renders default card', () => {
    const { container } = render(<Card>Content</Card>);
    expect(container).toMatchSnapshot();
  });

  it('renders glass card', () => {
    const { container } = render(<Card variant="glass">Glass content</Card>);
    expect(container).toMatchSnapshot();
  });

  it('passes additional className', () => {
    const { container } = render(<Card className="custom-class">Content</Card>);
    expect(container.querySelector('.custom-class')).not.toBeNull();
    expect(container).toMatchSnapshot();
  });
});
