/**
 * Unit tests for contactService — rate limiting, sanitization, and routing.
 *
 * These tests run without network calls (no Anthropic / Resend API).
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { checkRateLimit, ruleBasedClassify } from './contactService.js';

// ── Rate limit tests ──────────────────────────────────────────────────────────

describe('checkRateLimit', () => {
  const MAX = 5;
  const WINDOW_MS = 60_000;

  beforeEach(() => {
    // Reset module state between tests by using unique IPs per test group
    vi.useFakeTimers();
  });

  it('allows up to MAX requests within the window', () => {
    const ip = '192.168.1.1-ratelimit-test';
    for (let i = 0; i < MAX; i++) {
      expect(checkRateLimit(ip, MAX, WINDOW_MS)).toBe(false);
    }
  });

  it('blocks the (MAX+1)th request within the window', () => {
    const ip = '192.168.1.2-ratelimit-block';
    for (let i = 0; i < MAX; i++) {
      checkRateLimit(ip, MAX, WINDOW_MS);
    }
    expect(checkRateLimit(ip, MAX, WINDOW_MS)).toBe(true);
  });

  it('resets after the window expires', () => {
    const ip = '192.168.1.3-ratelimit-reset';
    for (let i = 0; i < MAX; i++) {
      checkRateLimit(ip, MAX, WINDOW_MS);
    }
    // Advance time past the window
    vi.advanceTimersByTime(WINDOW_MS + 1);
    // Should be allowed again
    expect(checkRateLimit(ip, MAX, WINDOW_MS)).toBe(false);
  });

  it('isolates rate limits per IP', () => {
    const ip1 = '10.0.0.1-isolated-a';
    const ip2 = '10.0.0.2-isolated-b';

    for (let i = 0; i < MAX; i++) {
      checkRateLimit(ip1, MAX, WINDOW_MS);
    }
    // ip1 is at limit, ip2 is not
    expect(checkRateLimit(ip1, MAX, WINDOW_MS)).toBe(true);
    expect(checkRateLimit(ip2, MAX, WINDOW_MS)).toBe(false);
  });
});

// ── Routing classification tests ──────────────────────────────────────────────

describe('ruleBasedClassify', () => {
  it('routes "pricing" keywords to sales', () => {
    const category = ruleBasedClassify('What is the pricing for your platform?');
    expect(category).toBe('sales');
  });

  it('routes "demo" keywords to sales', () => {
    const category = ruleBasedClassify('Can I get a demo of NexusHealth?');
    expect(category).toBe('sales');
  });

  it('routes "integration" keywords to technical', () => {
    const category = ruleBasedClassify('How does the EHR integration work with Epic?');
    expect(category).toBe('technical');
  });

  it('routes "API" keywords to technical', () => {
    const category = ruleBasedClassify('Where can I find the API documentation?');
    expect(category).toBe('technical');
  });

  it('routes "HIPAA" keywords to compliance', () => {
    const category = ruleBasedClassify('Is your platform HIPAA compliant?');
    expect(category).toBe('compliance');
  });

  it('routes "BAA" keywords to compliance', () => {
    const category = ruleBasedClassify('We need to sign a BAA before proceeding.');
    expect(category).toBe('compliance');
  });

  it('routes "support" keywords to support', () => {
    const category = ruleBasedClassify('I need help with a bug in the claims hub.');
    expect(category).toBe('support');
  });

  it('returns general for unrecognized messages', () => {
    const category = ruleBasedClassify('Hello, I would like to learn more about your company.');
    expect(category).toBe('general');
  });

  it('is case-insensitive', () => {
    expect(ruleBasedClassify('PRICING PLANS')).toBe('sales');
    expect(ruleBasedClassify('fhir api')).toBe('technical');
    expect(ruleBasedClassify('PHI compliance')).toBe('compliance');
  });
});
