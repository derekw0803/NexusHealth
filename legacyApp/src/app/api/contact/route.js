/**
 * /api/contact — REST endpoint (thin adapter)
 *
 * Provides an HTTP interface to the same contact-service logic used by the
 * Server Action in src/app/actions.js.  This route exists for:
 *   - Local development testing (curl / Postman)
 *   - Any future third-party webhook or external integration
 *
 * All business logic (validation, rate limiting, AI routing, email delivery)
 * lives in src/lib/contact-service.js — never in this file.
 */

import { processContact } from '../../../lib/contact-service';

export async function POST(request) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  try {
    const result = await processContact(body, ip);
    const status = result.status ?? (result.ok ? 200 : 500);
    // Strip the internal `status` hint before sending to client
    return Response.json({ ok: result.ok, ...(result.error && { error: result.error }) }, { status });
  } catch (err) {
    console.error('[/api/contact]', err);
    return Response.json({ ok: false, error: 'Internal error.' }, { status: 500 });
  }
}
