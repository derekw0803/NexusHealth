/**
 * Contact form domain types for NexusHealth.
 */

/** Routing category for inbound contact submissions. */
export type RoutingCategory =
  | 'PATIENT_SUPPORT'
  | 'HOSPITAL_SALES'
  | 'PILOT_REQUEST'
  | 'INVESTOR_INQUIRY'
  | 'PRESS_INQUIRY'
  | 'LEGAL_COMPLIANCE'
  | 'SECURITY_INCIDENT'
  | 'DEMO_REQUEST'
  | 'GENERAL';

/** Raw inbound contact form payload (unsanitized). */
export interface ContactPayload {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  source?: unknown;
  role?: unknown;
  hospital?: unknown;
  firmName?: unknown;
}

/** Sanitized and validated contact data. */
export interface SanitizedContact {
  name: string;
  email: string;
  message: string;
  source: string;
  role: string;
  hospital: string;
  firmName: string;
}

/** Result returned from processContact(). */
export interface ContactResult {
  ok: boolean;
  error?: string;
  /** HTTP status hint for REST callers. */
  status?: number;
}

/** Routing destination info for a category. */
export interface RoutingDestination {
  email: string;
  label: string;
  tag: string;
}
