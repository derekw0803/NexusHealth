// ─────────────────────────────────────────────────────────────────────────────
// Supabase client singleton
// Uses the service-role key (server-only — never import this in client components)
// ─────────────────────────────────────────────────────────────────────────────
import { createClient } from '@supabase/supabase-js';

let _client;

export function getDb() {
  if (!_client) {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
      throw new Error('SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in environment variables.');
    }
    _client = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY,
      {
        auth: { persistSession: false },
        db:   { schema: 'public' },
      }
    );
  }
  return _client;
}
