/**
 * Button — NexusHealth design system button primitive.
 *
 * Supports all button variants used across the landing page and V2 UI.
 */

import React from 'react';

/** Visual style variant. */
export type ButtonVariant = 'primary' | 'ghost' | 'pill' | 'default';

/** Size modifier. */
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. Defaults to 'default'. */
  variant?: ButtonVariant;
  /** Size modifier. Defaults to 'md'. */
  size?: ButtonSize;
  /** Shows a loading spinner and disables interaction. */
  loading?: boolean;
  /** Renders the button as an anchor tag (href required). */
  href?: string;
  children: React.ReactNode;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: 'btn btn-primary',
  ghost:   'btn btn-ghost',
  pill:    'btn btn-pill',
  default: 'btn',
};

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
};

/**
 * Renders a styled button consistent with the NexusHealth design system.
 *
 * @example
 * ```tsx
 * <Button variant="primary" onClick={handleClick}>Get Started</Button>
 * <Button variant="ghost" size="sm">Learn More</Button>
 * ```
 */
export function Button({
  variant = 'default',
  size    = 'md',
  loading = false,
  href,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps): React.ReactElement {
  const cls = [
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    className,
  ].filter(Boolean).join(' ');

  if (href) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }

  return (
    <button
      className={cls}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      {loading ? <span className="spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
