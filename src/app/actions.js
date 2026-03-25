'use server';

/**
 * actions.js — Next.js Server Actions
 *
 * These functions run exclusively on the server. When imported and called
 * from a Client Component, Next.js handles the server-side invocation
 * transparently — no API URL is exposed to the browser, no fetch() call
 * appears in client code.
 */

import { headers } from 'next/headers';
import { processContact } from '../lib/contact-service';

/**
 * submitContact(data)
 *
 * Server Action — called directly from window._submitContact in page.js.
 * Extracts the caller's IP from request headers (populated by Vercel / Next.js)
 * and delegates to the contact service for validation, AI routing, and email delivery.
 *
 * @param {object} data - { name, email, message, source, role, hospital, firmName }
 * @returns {Promise<{ ok: boolean, error?: string }>}
 */
export async function submitContact(data) {
  const headersList = await headers();
  const ip =
    headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headersList.get('x-real-ip') ||
    'unknown';

  try {
    return await processContact(data, ip);
  } catch (err) {
    console.error('[submitContact action]', err);
    return { ok: false, error: 'Internal error. Please try again.' };
  }
}
