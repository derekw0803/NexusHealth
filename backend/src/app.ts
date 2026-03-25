/**
 * NexusHealth Express application factory.
 *
 * Configures security headers, CORS, body parsing, and mounts all API routes.
 * Exported separately from server.ts to allow unit testing without starting
 * an HTTP listener.
 */

import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import apiRouter from '../../routes/index.js';

/**
 * Creates and configures the Express application.
 * @returns Configured Express app instance
 */
export function createApp(): Application {
  const app = express();

  // ── Security headers (mirrors next.config.mjs headers) ──────────────────
  app.use(helmet({
    contentSecurityPolicy: false, // CSP managed at CDN/proxy level
  }));

  // ── CORS — restrict to configured frontend origin ────────────────────────
  const allowedOrigin = process.env['FRONTEND_ORIGIN'] || 'http://localhost:5173';
  app.use(cors({
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'x-seed-secret'],
    credentials: false,
  }));

  // ── Body parsing ─────────────────────────────────────────────────────────
  app.use(express.json({ limit: '2mb' }));

  // ── Health check ─────────────────────────────────────────────────────────
  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // ── API routes ───────────────────────────────────────────────────────────
  app.use('/api', apiRouter);

  // ── 404 handler ──────────────────────────────────────────────────────────
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' });
  });

  // ── Global error handler ─────────────────────────────────────────────────
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[NexusHealth]', err.message);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
