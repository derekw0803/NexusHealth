import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Input } from './Input';

describe('Input', () => {
  it('renders basic input without label', () => {
    const { container } = render(<Input placeholder="Enter value" />);
    expect(container).toMatchSnapshot();
  });

  it('renders input with label', () => {
    const { container } = render(<Input label="Name" placeholder="Jane Smith" />);
    expect(container).toMatchSnapshot();
  });

  it('renders input with error', () => {
    const { container } = render(<Input label="Email" error="Invalid email address" />);
    expect(container.querySelector('[role="alert"]')).not.toBeNull();
    expect(container).toMatchSnapshot();
  });

  it('renders textarea when multiline', () => {
    const { container } = render(<Input label="Message" multiline rows={5} />);
    expect(container.querySelector('textarea')).not.toBeNull();
    expect(container).toMatchSnapshot();
  });

  it('links label to input via htmlFor', () => {
    const { container } = render(<Input label="Hospital Name" />);
    const label = container.querySelector('label');
    const input = container.querySelector('input');
    expect(label?.htmlFor).toBe(input?.id);
  });
});
