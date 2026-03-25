/** Generic API response envelope and error types. */

/** Standard API error response. */
export interface ApiError {
  error: string;
  code?: number;
}

/** Wraps a successful API response. */
export interface ApiSuccess<T> {
  data: T;
}

/** Contact form submission payload. */
export interface ContactPayload {
  name: string;
  email: string;
  company?: string;
  role?: string;
  hospitalSize?: string;
  message: string;
  source?: string;
}

/** Contact form result. */
export interface ContactResult {
  success: boolean;
  category?: string;
  message?: string;
}
