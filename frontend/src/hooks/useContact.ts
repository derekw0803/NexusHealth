/**
 * useContact — manages contact form submission state.
 *
 * Wraps api.contact.submit and exposes loading, error, and success state
 * so form components stay free of fetch logic.
 */

import { useState, useCallback } from 'react';
import { api } from '../lib/api';
import type { ContactPayload, ContactResult } from '../types';

interface UseContactReturn {
  /** Submit the contact form. Returns the result or null on error. */
  submit: (data: ContactPayload) => Promise<ContactResult | null>;
  /** True while the request is in flight. */
  loading: boolean;
  /** Error message if the last request failed, otherwise null. */
  error: string | null;
  /** True if the last request succeeded. */
  success: boolean;
  /** Reset state back to initial (call after closing a success modal). */
  reset: () => void;
}

/**
 * Hook for submitting the NexusHealth contact form.
 *
 * @example
 * ```tsx
 * const { submit, loading, error, success } = useContact();
 * await submit({ name: 'Jane', email: 'jane@acme.com', message: 'Hello' });
 * ```
 */
export function useContact(): UseContactReturn {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const submit = useCallback(async (data: ContactPayload): Promise<ContactResult | null> => {
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const result = await api.contact.submit(data);
      setSuccess(true);
      return result;
    } catch (err) {
      setError((err as Error).message || 'Something went wrong. Please try again.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setLoading(false);
    setError(null);
    setSuccess(false);
  }, []);

  return { submit, loading, error, success, reset };
}
