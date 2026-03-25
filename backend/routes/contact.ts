/**
 * POST /api/contact — Contact form endpoint.
 *
 * Thin adapter: extracts the caller IP and delegates all business logic
 * (rate limiting, sanitization, AI routing, email delivery) to contactService.
 */

import { Router, type Request, type Response } from 'express';
import { processContact } from '../src/services/contactService.js';
import type { ContactPayload } from '../src/types/index.js';

const router = Router();

router.post('/', async (req: Request, res: Response): Promise<void> => {
  const ip =
    (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    'unknown';

  try {
    const result = await processContact(req.body as ContactPayload, ip);
    const status = result.status ?? (result.ok ? 200 : 500);
    res.status(status).json({
      ok: result.ok,
      ...(result.error && { error: result.error }),
    });
  } catch (err) {
    console.error('[/api/contact]', err);
    res.status(500).json({ ok: false, error: 'Internal error.' });
  }
});

export default router;
