/**
 * Unit tests for claimsStore — PHI encryption / decryption and patient anonymization.
 *
 * These tests run without Supabase (no network calls).
 * They verify that the encryption format is stable and round-trips correctly
 * so existing Supabase rows remain readable after the TypeScript migration.
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { encryptPHI, decryptPHI, anonymizePatient } from './claimsStore.js';

// Set a deterministic test key (64 hex chars = 32 bytes)
const TEST_KEY = 'a'.repeat(64);

beforeAll(() => {
  process.env['PHI_ENCRYPTION_KEY'] = TEST_KEY;
  process.env['PATIENT_TOKEN_SALT'] = 'test-salt-for-unit-tests';
});

describe('encryptPHI', () => {
  it('returns a PHI blob with required fields', () => {
    const blob = encryptPHI('James Morrison', 'patientName');
    expect(blob).toMatchObject({
      __phi:     true,
      field:     'patientName',
      algorithm: 'AES-256-GCM',
    });
    expect(typeof blob.ciphertext).toBe('string');
    expect(typeof blob.iv).toBe('string');
    expect(typeof blob.authTag).toBe('string');
    expect(typeof blob.encryptedAt).toBe('string');
  });

  it('produces different ciphertexts for the same plaintext (unique IV per call)', () => {
    const a = encryptPHI('James Morrison', 'patientName');
    const b = encryptPHI('James Morrison', 'patientName');
    // IVs must differ
    expect(a.iv).not.toBe(b.iv);
    // Ciphertexts must differ (IV-dependent)
    expect(a.ciphertext).not.toBe(b.ciphertext);
  });

  it('stores the correct field name in the blob', () => {
    const fields = ['patientName', 'patientDOB', 'patientMRN', 'memberId', 'serviceDate', 'patientAddress'];
    for (const field of fields) {
      const blob = encryptPHI('test value', field);
      expect(blob.field).toBe(field);
    }
  });
});

describe('decryptPHI', () => {
  it('round-trips plaintext correctly', () => {
    const testCases = [
      ['James Morrison', 'patientName'],
      ['1972-04-15', 'patientDOB'],
      ['MRN-882-4421', 'patientMRN'],
      ['AET-8821-4421-X', 'memberId'],
      ['2026-01-10', 'serviceDate'],
      ['1847 Oak Street, Columbus OH 43215', 'patientAddress'],
    ] as const;

    for (const [plaintext, field] of testCases) {
      const blob    = encryptPHI(plaintext, field);
      const decoded = decryptPHI(blob);
      expect(decoded).toBe(plaintext);
    }
  });

  it('handles unicode characters correctly', () => {
    const plaintext = 'María Rodríguez';
    const blob      = encryptPHI(plaintext, 'patientName');
    expect(decryptPHI(blob)).toBe(plaintext);
  });

  it('handles empty string', () => {
    const blob = encryptPHI('', 'patientName');
    expect(decryptPHI(blob)).toBe('');
  });

  it('throws on tampered authTag', () => {
    const blob = encryptPHI('secret', 'patientName');
    const tampered = { ...blob, authTag: Buffer.from('bad_auth_tag_bad_').toString('base64') };
    expect(() => decryptPHI(tampered)).toThrow();
  });

  it('throws on tampered ciphertext', () => {
    const blob = encryptPHI('secret', 'patientName');
    const ct   = Buffer.from(blob.ciphertext, 'base64');
    ct[0] ^= 0xff; // flip bits
    const tampered = { ...blob, ciphertext: ct.toString('base64') };
    expect(() => decryptPHI(tampered)).toThrow();
  });
});

describe('anonymizePatient', () => {
  it('returns a SHA-256 based token prefixed with PAT_', () => {
    const token = anonymizePatient('MRN-882-4421', 'FISHER-TITUS');
    expect(token).toMatch(/^PAT_[a-f0-9]{24}$/);
  });

  it('is deterministic — same inputs always produce the same token', () => {
    const a = anonymizePatient('MRN-882-4421', 'FISHER-TITUS');
    const b = anonymizePatient('MRN-882-4421', 'FISHER-TITUS');
    expect(a).toBe(b);
  });

  it('produces different tokens for different patients', () => {
    const a = anonymizePatient('MRN-882-4421', 'FISHER-TITUS');
    const b = anonymizePatient('MRN-447-8819', 'FISHER-TITUS');
    expect(a).not.toBe(b);
  });

  it('produces different tokens for same MRN at different hospitals', () => {
    const a = anonymizePatient('MRN-882-4421', 'FISHER-TITUS');
    const b = anonymizePatient('MRN-882-4421', 'LUMINIS');
    expect(a).not.toBe(b);
  });

  it('token length is exactly 28 characters (PAT_ + 24 hex)', () => {
    const token = anonymizePatient('any-mrn', 'any-hospital');
    expect(token).toHaveLength(28);
  });
});
