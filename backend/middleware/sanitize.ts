/**
 * Input sanitization middleware for NexusHealth.
 *
 * Strips control characters and enforces maximum field lengths on the
 * request body. Passes through after sanitizing — does not block requests.
 */

import type { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Sanitizes a single string value: removes control characters and trims.
 *
 * @param val - Input value.
 * @param maxLen - Maximum allowed length.
 * @returns {string} Sanitized string.
 */
export function sanitizeString(val: unknown, maxLen = 500): string {
  if (typeof val !== 'string') return '';
  return val
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim()
    .slice(0, maxLen);
}

/**
 * Express middleware that sanitizes all string fields in `req.body`.
 * Applied to routes that accept user-supplied text (contact form, chat, etc.).
 *
 * @returns {RequestHandler} Express middleware.
 */
export function sanitizeBody(): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.body && typeof req.body === 'object') {
      for (const [key, val] of Object.entries(req.body)) {
        if (typeof val === 'string') {
          (req.body as Record<string, unknown>)[key] = sanitizeString(
            val,
            2000,
          );
        }
      }
    }
    next();
  };
}
