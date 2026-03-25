/**
 * Authentication middleware for NexusHealth.
 *
 * Currently provides:
 *   - seedAuth: verifies x-seed-secret header (used by /api/seed)
 *
 * Future slot for JWT / NextAuth session token validation when auth is
 * implemented (NEXTAUTH_SECRET env var is already reserved).
 */

import type { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Middleware that requires a valid `x-seed-secret` header.
 * Used exclusively by the /api/seed route to prevent unauthorized seeding.
 *
 * @returns {RequestHandler} Express middleware.
 */
export function seedAuth(): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    const secret = req.headers['x-seed-secret'];
    if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    next();
  };
}
