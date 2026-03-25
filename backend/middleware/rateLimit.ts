/**
 * Reusable rate-limiting Express middleware factory for NexusHealth.
 *
 * Stores counters in-memory per serverless instance (same behaviour as the
 * original Next.js implementation in contact-service.js).
 */

import type { Request, Response, NextFunction, RequestHandler } from 'express';

interface RateEntry {
  count: number;
  resetAt: number;
}

/**
 * Creates an Express middleware that enforces a per-IP request rate limit.
 *
 * @param maxRequests - Maximum allowed requests per window (default 5).
 * @param windowMs - Window size in milliseconds (default 60 000 ms).
 * @returns {RequestHandler} Express middleware.
 *
 * @example
 * app.use('/api/contact', createRateLimit(5, 60_000));
 */
export function createRateLimit(
  maxRequests = 5,
  windowMs = 60_000,
): RequestHandler {
  const rateMap = new Map<string, RateEntry>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip =
      (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
      req.socket.remoteAddress ||
      'unknown';

    const now = Date.now();
    const entry = rateMap.get(ip);

    if (!entry || entry.resetAt < now) {
      rateMap.set(ip, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (entry.count >= maxRequests) {
      res.status(429).json({
        ok: false,
        error: 'Too many requests. Please try again in a minute.',
      });
      return;
    }

    entry.count++;
    next();
  };
}
