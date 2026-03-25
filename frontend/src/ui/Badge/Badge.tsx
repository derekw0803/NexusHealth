/**
 * Badge — NexusHealth status indicator primitive.
 *
 * Used for claim stages, EHR connection status, and feature tags.
 */

import React from 'react';

/** Color variant for the badge. */
export type BadgeVariant = 'teal' | 'gold' | 'red' | 'green' | 'default';

export interface BadgeProps {
  /** Color scheme. Defaults to 'default'. */
  variant?: BadgeVariant;
  /** Additional CSS classes. */
  className?: string;
  children: React.ReactNode;
}

const VARIANT_CLASS: Record<BadgeVariant, string> = {
  teal:    'badge badge-teal',
  gold:    'badge badge-gold',
  red:     'badge badge-red',
  green:   'badge badge-green',
  default: 'badge',
};

/**
 * Small label for indicating status or categorizing content.
 *
 * @example
 * ```tsx
 * <Badge variant="teal">Connected</Badge>
 * <Badge variant="gold">Appeal Ready</Badge>
 * <Badge variant="red">Denied</Badge>
 * ```
 */
export function Badge({
  variant   = 'default',
  className = '',
  children,
}: BadgeProps): React.ReactElement {
  const cls = [VARIANT_CLASS[variant], className].filter(Boolean).join(' ');
  return <span className={cls}>{children}</span>;
}
