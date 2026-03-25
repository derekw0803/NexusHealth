/**
 * Card — NexusHealth surface container primitive.
 *
 * Renders a styled container using the .card or .glass-card CSS classes
 * from globals.css.
 */

import React from 'react';

/** Visual surface style. */
export type CardVariant = 'default' | 'glass';

export interface CardProps {
  /** Surface style. Defaults to 'default'. */
  variant?: CardVariant;
  /** Additional CSS classes. */
  className?: string;
  children: React.ReactNode;
}

const VARIANT_CLASS: Record<CardVariant, string> = {
  default: 'card',
  glass:   'glass-card',
};

/**
 * Surface container component matching the NexusHealth design system.
 *
 * @example
 * ```tsx
 * <Card>Standard card content</Card>
 * <Card variant="glass">Glass surface content</Card>
 * ```
 */
export function Card({
  variant   = 'default',
  className = '',
  children,
}: CardProps): React.ReactElement {
  const cls = [VARIANT_CLASS[variant], className].filter(Boolean).join(' ');
  return <div className={cls}>{children}</div>;
}
