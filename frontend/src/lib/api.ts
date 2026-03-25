/**
 * NexusHealth typed API client.
 *
 * Wraps fetch calls to the Express backend. All endpoints use the same
 * base URL (VITE_API_BASE_URL, defaulting to http://localhost:3001).
 *
 * Replace any Next.js Server Action or internal fetch('/api/...') call
 * with the corresponding method here.
 */

import type { ContactPayload, ContactResult, ChatRequest, ChatResponse, ClaimsQuery, Claim, ClaimsStats } from '../types/index';

const BASE_URL = (import.meta.env['VITE_API_BASE_URL'] as string | undefined) || 'http://localhost:3001';

// ── Core fetch helpers ────────────────────────────────────────────────────────

async function post<T>(path: string, body: unknown, headers: Record<string, string> = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const json = await res.json() as T;
  if (!res.ok) throw new Error((json as { error?: string }).error || `Request failed: ${res.status}`);
  return json;
}

async function get<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const qs  = new URLSearchParams(params).toString();
  const url = `${BASE_URL}${path}${qs ? '?' + qs : ''}`;
  const res = await fetch(url);
  const json = await res.json() as T;
  if (!res.ok) throw new Error((json as { error?: string }).error || `Request failed: ${res.status}`);
  return json;
}

async function patch<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json() as T;
  if (!res.ok) throw new Error((json as { error?: string }).error || `Request failed: ${res.status}`);
  return json;
}

// ── API surface ───────────────────────────────────────────────────────────────

export const api = {
  /** Contact form submission — replaces the Next.js submitContact Server Action. */
  contact: {
    submit: (data: ContactPayload): Promise<ContactResult> =>
      post<ContactResult>('/api/contact', data),
  },

  /** NexusAI chat — replaces the internal fetch('/api/chat') call. */
  chat: {
    send: (data: ChatRequest): Promise<ChatResponse> =>
      post<ChatResponse>('/api/chat', data),
  },

  /** Claims management. */
  claims: {
    /** Direct appeal generation (no DB). */
    generate: (data: unknown): Promise<unknown> =>
      post<unknown>('/api/claims', data),

    /** Submit a new denied claim with PHI encryption. */
    submit: (data: unknown): Promise<{ claimId: string }> =>
      post<{ claimId: string }>('/api/claims/submit', data),

    /** Run AI analysis on a stored claim. */
    analyze: (data: unknown): Promise<unknown> =>
      post<unknown>('/api/claims/analyze', data),

    /** Query the claims hub list. */
    hub: (params: ClaimsQuery = {}): Promise<{ claims: Claim[]; stats: ClaimsStats }> =>
      get<{ claims: Claim[]; stats: ClaimsStats }>('/api/claims/hub', params as Record<string, string>),

    /** Update a claim stage. */
    updateStage: (claimId: string, stage: string, hospitalId: string): Promise<unknown> =>
      patch<unknown>('/api/claims/hub', { claimId, stage, hospitalId }),
  },

  /** FHIR R4 gateway. */
  fhir: {
    get: (params: Record<string, string> = {}): Promise<unknown> =>
      get<unknown>('/api/fhir', params),
  },

  /** Hospital and physician search. */
  search: {
    query: (q: string, type = 'all', limit = 10): Promise<unknown> =>
      get<unknown>('/api/search', { q, type, limit: String(limit) }),
  },

  /** Seed demo data (development only). */
  seed: {
    run: (secret: string): Promise<unknown> =>
      post<unknown>('/api/seed', {}, { 'x-seed-secret': secret }),
  },

  /** Full pipeline demo for investor/CEO demos. */
  demo: {
    pipeline: (): Promise<unknown> =>
      post<unknown>('/api/demo/pipeline', {}),
  },
};
