import React from 'react';
import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders default badge', () => {
    const { container } = render(<Badge>Status</Badge>);
    expect(container).toMatchSnapshot();
  });

  it('renders teal badge', () => {
    const { container } = render(<Badge variant="teal">Connected</Badge>);
    expect(container).toMatchSnapshot();
  });

  it('renders gold badge', () => {
    const { container } = render(<Badge variant="gold">Appeal Ready</Badge>);
    expect(container).toMatchSnapshot();
  });

  it('renders red badge', () => {
    const { container } = render(<Badge variant="red">Denied</Badge>);
    expect(container).toMatchSnapshot();
  });

  it('renders green badge', () => {
    const { container } = render(<Badge variant="green">Won</Badge>);
    expect(container).toMatchSnapshot();
  });
});
