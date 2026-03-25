/**
 * Anthropic client singleton for NexusHealth backend.
 *
 * The client reads ANTHROPIC_API_KEY from the environment.
 * Returns null if the key is not set, allowing callers to fall back gracefully.
 */

import Anthropic from '@anthropic-ai/sdk';

let _client: Anthropic | null = null;

/**
 * Returns the singleton Anthropic client, or null if ANTHROPIC_API_KEY is absent.
 *
 * @returns {Anthropic | null} Authenticated Anthropic client, or null.
 */
export function getAnthropicClient(): Anthropic | null {
  if (!process.env.ANTHROPIC_API_KEY) return null;
  if (!_client) {
    _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return _client;
}
