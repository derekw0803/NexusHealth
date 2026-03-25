/**
 * Unit tests for the createRateLimit Express middleware factory.
 *
 * Uses mock Request/Response objects — no HTTP server needed.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { createRateLimit } from './rateLimit.js';

function makeMocks(ip: string) {
  const req = { ip } as Request;
  const res = {
    status: vi.fn().mockReturnThis(),
    json:   vi.fn().mockReturnThis(),
  } as unknown as Response;
  const next: NextFunction = vi.fn();
  return { req, res, next };
}

describe('createRateLimit middleware', () => {
  const MAX    = 3;
  const WINDOW = 60_000;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('calls next() for requests within the limit', () => {
    const middleware = createRateLimit(MAX, WINDOW);
    for (let i = 0; i < MAX; i++) {
      const { req, res, next } = makeMocks('1.2.3.4-middleware-pass');
      middleware(req, res, next);
      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    }
  });

  it('returns 429 when limit is exceeded', () => {
    const middleware = createRateLimit(MAX, WINDOW);
    const ip = '1.2.3.5-middleware-block';

    for (let i = 0; i < MAX; i++) {
      const { req, res, next } = makeMocks(ip);
      middleware(req, res, next);
    }

    const { req, res, next } = makeMocks(ip);
    middleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(429);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringContaining('rate limit') })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('resets after the window expires', () => {
    const middleware = createRateLimit(MAX, WINDOW);
    const ip = '1.2.3.6-middleware-reset';

    for (let i = 0; i < MAX; i++) {
      const { req, res, next } = makeMocks(ip);
      middleware(req, res, next);
    }

    vi.advanceTimersByTime(WINDOW + 1);

    const { req, res, next } = makeMocks(ip);
    middleware(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('isolates limits per IP address', () => {
    const middleware = createRateLimit(MAX, WINDOW);
    const ipA = '1.2.3.7-isolated-a';
    const ipB = '1.2.3.8-isolated-b';

    for (let i = 0; i < MAX; i++) {
      const { req, res, next } = makeMocks(ipA);
      middleware(req, res, next);
    }

    // ipA should now be blocked
    const { req: reqA, res: resA, next: nextA } = makeMocks(ipA);
    middleware(reqA, resA, nextA);
    expect(resA.status).toHaveBeenCalledWith(429);

    // ipB should still pass
    const { req: reqB, res: resB, next: nextB } = makeMocks(ipB);
    middleware(reqB, resB, nextB);
    expect(nextB).toHaveBeenCalled();
    expect(resB.status).not.toHaveBeenCalled();
  });
});
