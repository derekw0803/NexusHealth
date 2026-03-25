/**
 * Spinner — NexusHealth loading state indicator primitive.
 */

import React from 'react';

/** Size variant. */
export type SpinnerSize = 'sm' | 'md' | 'lg';

export interface SpinnerProps {
  /** Size of the spinner. Defaults to 'md'. */
  size?: SpinnerSize;
  /** Accessible label for screen readers. Defaults to 'Loading…'. */
  label?: string;
  /** Additional CSS classes. */
  className?: string;
}

const SIZE_CLASS: Record<SpinnerSize, string> = {
  sm: 'spinner spinner-sm',
  md: 'spinner',
  lg: 'spinner spinner-lg',
};

/**
 * Animated loading indicator.
 *
 * @example
 * ```tsx
 * <Spinner />
 * <Spinner size="sm" label="Sending…" />
 * ```
 */
export function Spinner({
  size      = 'md',
  label     = 'Loading…',
  className = '',
}: SpinnerProps): React.ReactElement {
  const cls = [SIZE_CLASS[size], className].filter(Boolean).join(' ');
  return (
    <span
      className={cls}
      role="status"
      aria-label={label}
      aria-live="polite"
    />
  );
}
