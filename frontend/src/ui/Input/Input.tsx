/**
 * Input — NexusHealth form input primitive.
 *
 * Renders a labeled text input or textarea matching the design system styles.
 */

import React from 'react';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id'> {
  /** Label text displayed above the input. */
  label?: string;
  /** Error message displayed below the input. */
  error?: string;
  /** HTML id (auto-generated from label if omitted). */
  id?: string;
  /** Renders a textarea instead of an input. */
  multiline?: boolean;
  /** Number of rows for textarea. Defaults to 4. */
  rows?: number;
}

/**
 * Labeled form input with optional error state.
 *
 * @example
 * ```tsx
 * <Input label="Name" placeholder="Jane Smith" value={name} onChange={e => setName(e.target.value)} />
 * <Input label="Message" multiline rows={5} value={msg} onChange={...} />
 * <Input label="Email" error="Invalid email address" value={email} onChange={...} />
 * ```
 */
export function Input({
  label,
  error,
  id,
  multiline = false,
  rows = 4,
  className = '',
  ...props
}: InputProps): React.ReactElement {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const cls = ['form-input', error ? 'form-input--error' : '', className].filter(Boolean).join(' ');

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={inputId} className="form-label">
          {label}
        </label>
      )}
      {multiline ? (
        <textarea
          id={inputId}
          className={cls}
          rows={rows}
          {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={inputId}
          className={cls}
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...props}
        />
      )}
      {error && (
        <span id={`${inputId}-error`} className="form-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
