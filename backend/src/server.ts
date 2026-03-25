/**
 * NexusHealth API server entry point.
 *
 * Loads environment variables from .env (development only), creates the
 * Express app, and starts the HTTP listener on PORT (default 3001).
 *
 * Start with:
 *   npm run dev   — tsx watch (hot reload)
 *   npm start     — node dist/src/server.js (production build)
 */

import { createApp } from './app.js';

const PORT = parseInt(process.env['PORT'] || '3001', 10);

const app = createApp();

app.listen(PORT, () => {
  console.log(`[NexusHealth] API server running on http://localhost:${PORT}`);
  console.log(`[NexusHealth] Frontend origin: ${process.env['FRONTEND_ORIGIN'] || 'http://localhost:5173'}`);
});
