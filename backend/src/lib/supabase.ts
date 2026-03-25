/**
 * Supabase client singleton for NexusHealth backend.
 *
 * Uses the service-role key — server-only. Never expose to the client.
 * The client is lazily initialized on first call and reused across requests.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

let _client: SupabaseClient | null = null;

/**
 * Returns the singleton Supabase client.
 *
 * @throws {Error} If SUPABASE_URL or SUPABASE_SERVICE_KEY env vars are missing.
 * @returns {SupabaseClient} The authenticated Supabase client.
 */
export function getDb(): SupabaseClient {
  if (!_client) {
    if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) {
      throw new Error(
        'SUPABASE_URL and SUPABASE_SERVICE_KEY must be set in environment variables.',
      );
    }
    _client = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_KEY,
      {
        auth: { persistSession: false },
        db: { schema: 'public' },
      },
    );
  }
  return _client;
}
