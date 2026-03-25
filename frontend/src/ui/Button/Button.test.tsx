import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Button } from './Button';

describe('Button', () => {
  it('renders default variant', () => {
    const { container } = render(<Button>Click me</Button>);
    expect(container).toMatchSnapshot();
  });

  it('renders primary variant', () => {
    const { container } = render(<Button variant="primary">Get Started</Button>);
    expect(container).toMatchSnapshot();
  });

  it('renders ghost variant', () => {
    const { container } = render(<Button variant="ghost">Learn More</Button>);
    expect(container).toMatchSnapshot();
  });

  it('renders pill variant', () => {
    const { container } = render(<Button variant="pill">View Pricing</Button>);
    expect(container).toMatchSnapshot();
  });

  it('renders loading state', () => {
    const { container } = render(<Button loading>Submitting</Button>);
    expect(container).toMatchSnapshot();
  });

  it('renders as anchor when href is provided', () => {
    const { container } = render(<Button href="/v2">Go to V2</Button>);
    expect(container.querySelector('a')).not.toBeNull();
    expect(container).toMatchSnapshot();
  });

  it('is disabled when loading', () => {
    const { container } = render(<Button loading>Submit</Button>);
    expect(container.querySelector('button')).toBeDisabled();
  });
});
