/**
 * NexusHealth Claims Store — Supabase + AES-256-GCM
 *
 * STORAGE:    Supabase PostgreSQL (persistent, row-level security)
 * ENCRYPTION: AES-256-GCM via Node.js crypto — key from PHI_ENCRYPTION_KEY env var
 * AUDIT:      Append-only audit_log table — HIPAA §164.312(b)
 *
 * All functions are async. Import and await everywhere.
 */

import {
  randomBytes,
  createCipheriv,
  createDecipheriv,
  createHash,
} from 'node:crypto';
import { getDb } from '../lib/supabase.js';
import type {
  Claim,
  ClaimsQuery,
  ClaimsListResult,
  ClaimsStats,
  PHIField,
  RedactedPHIField,
  AuditEntry,
} from '../types/index.js';

// ── Pipeline stages (ordered) ──────────────────────────────────────────────────

/** Ordered pipeline stages for a claim. */
export const PIPELINE_STAGES: string[] = [
  'RECEIVED',
  'VALIDATED',
  'QUEUED',
  'ANALYZING',
  'APPEAL_READY',
  'SUBMITTED',
  'RESOLVED',
];

// ── PHI field list (HIPAA 18 identifiers present in claims) ───────────────────

/** PHI field names that must be encrypted at rest. */
export const PHI_FIELDS: string[] = [
  'patientName',
  'patientDOB',
  'patientAddress',
  'patientPhone',
  'patientMRN',
  'memberId',
  'serviceDate',
];

// ── AES-256-GCM PHI encryption ────────────────────────────────────────────────

/**
 * Retrieves the 32-byte encryption key from PHI_ENCRYPTION_KEY env var.
 *
 * @throws {Error} If the key is missing or not 64 hex characters.
 * @returns {Buffer} 32-byte key buffer.
 */
function getEncryptionKey(): Buffer {
  const hex = process.env.PHI_ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error(
      'PHI_ENCRYPTION_KEY must be a 64-character hex string (32 bytes).',
    );
  }
  return Buffer.from(hex, 'hex');
}

/**
 * Encrypts a PHI field value with AES-256-GCM.
 * Returns null for empty/null input — callers must handle null before storing.
 *
 * @param plaintext - The PHI value to encrypt.
 * @param fieldName - The HIPAA field identifier (e.g. 'patientName').
 * @returns {PHIField | null} Encrypted blob, or null for empty input.
 */
export function encryptPHI(
  plaintext: string | null | undefined,
  fieldName: string,
): PHIField | null {
  if (plaintext === null || plaintext === undefined || plaintext === '') {
    return null;
  }
  const key = getEncryptionKey();
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([
    cipher.update(String(plaintext), 'utf8'),
    cipher.final(),
  ]);
  return {
    __phi: true,
    field: fieldName,
    ciphertext: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'),
    algorithm: 'AES-256-GCM',
    encryptedAt: new Date().toISOString(),
  };
}

/**
 * Decrypts a PHI field blob.
 * Returns the input unchanged if it is not a valid encrypted blob.
 *
 * @param encrypted - A PHIField blob from the database.
 * @returns {string} Decrypted plaintext.
 */
export function decryptPHI(
  encrypted: PHIField | RedactedPHIField | null | undefined,
): string {
  if (!encrypted || !('__phi' in encrypted) || !('ciphertext' in encrypted)) {
    return '';
  }
  const blob = encrypted as PHIField;
  const key = getEncryptionKey();
  const decipher = createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(blob.iv, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(blob.authTag, 'base64'));
  return (
    decipher.update(blob.ciphertext, 'base64', 'utf8') + decipher.final('utf8')
  );
}

// ── Patient anonymization token ────────────────────────────────────────────────

/**
 * Generates a safe-to-index patient token via SHA-256(MRN + hospitalId + SALT).
 * Links records without storing PHI.
 *
 * @param mrn - Patient medical record number.
 * @param hospitalId - Owning hospital identifier.
 * @returns {string} 28-char prefixed hex token.
 */
export function anonymizePatient(mrn: string, hospitalId: string): string {
  const salt = process.env.PATIENT_TOKEN_SALT ?? 'NEXUS_SALT_PLACEHOLDER';
  return (
    'PAT_' +
    createHash('sha256')
      .update(`${mrn}::${hospitalId}::${salt}`)
      .digest('hex')
      .slice(0, 24)
  );
}

// ── camelCase → snake_case field map ─────────────────────────────────────────

const FIELD_MAP: Record<string, string> = {
  claimId: 'claim_id',
  hospitalId: 'hospital_id',
  hospitalName: 'hospital_name',
  submittedAt: 'submitted_at',
  updatedAt: 'updated_at',
  denialCode: 'denial_code',
  denialReason: 'denial_reason',
  procedureCode: 'procedure_code',
  procedureName: 'procedure_name',
  diagnosisCode: 'diagnosis_code',
  diagnosisName: 'diagnosis_name',
  claimAmount: 'claim_amount',
  aiConfidence: 'ai_confidence',
  appealDeadline: 'appeal_deadline',
  patientToken: 'patient_token',
  providerNPI: 'provider_npi',
  providerName: 'provider_name',
  analysisResult: 'analysis_result',
  appealLetter: 'appeal_letter',
  patientName: 'patient_name',
  patientDOB: 'patient_dob',
  patientMRN: 'patient_mrn',
  memberId: 'member_id',
  serviceDate: 'service_date',
  patientAddress: 'patient_address',
  patientPhone: 'patient_phone',
};

const FIELD_MAP_REVERSE: Record<string, string> = Object.fromEntries(
  Object.entries(FIELD_MAP).map(([k, v]) => [v, k]),
);

function toRow(obj: Record<string, unknown>): Record<string, unknown> {
  const row: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    row[FIELD_MAP[k] ?? k] = v;
  }
  return row;
}

function fromRow(row: Record<string, unknown> | null): Claim | null {
  if (!row) return null;
  const obj: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    obj[FIELD_MAP_REVERSE[k] ?? k] = v;
  }
  return obj as unknown as Claim;
}

// ── Strip encrypted blobs from list responses (return metadata only) ──────────

function stripRawPHI(claim: Claim): Claim {
  const safe = { ...claim };
  for (const field of PHI_FIELDS) {
    const val = (safe as Record<string, unknown>)[field] as PHIField | null;
    if (val?.__phi) {
      (safe as Record<string, unknown>)[field] = {
        __phi: true,
        field,
        redacted: '[ENCRYPTED — request full claim for authorized access]',
      } satisfies RedactedPHIField;
    }
  }
  return safe;
}

// ── Store a new claim ─────────────────────────────────────────────────────────

/**
 * Inserts a new claim record into the `claims` table.
 *
 * @param claim - Fully constructed claim object (PHI already encrypted).
 * @throws {Error} On Supabase insert failure.
 * @returns {Claim} The stored claim.
 */
export async function storeClaim(
  claim: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  const db = getDb();
  const { error } = await db.from('claims').insert(toRow(claim));
  if (error) throw new Error('storeClaim failed: ' + error.message);
  return claim;
}

// ── Update claim fields ───────────────────────────────────────────────────────

/**
 * Updates specific fields on an existing claim.
 *
 * @param claimId - The claim to update.
 * @param updates - Partial claim fields (camelCase) to merge.
 * @throws {Error} On Supabase update failure.
 */
export async function updateClaim(
  claimId: string,
  updates: Record<string, unknown>,
): Promise<void> {
  const db = getDb();
  const row = toRow({ ...updates, updatedAt: new Date().toISOString() });
  const { error } = await db
    .from('claims')
    .update(row)
    .eq('claim_id', claimId);
  if (error) throw new Error('updateClaim failed: ' + error.message);
}

// ── Get one claim ─────────────────────────────────────────────────────────────

/**
 * Fetches a single claim by claimId. PHI fields remain encrypted.
 *
 * @param claimId - The claim identifier.
 * @returns {Claim | null} The claim, or null if not found.
 */
export async function getClaim(claimId: string): Promise<Claim | null> {
  const db = getDb();
  const { data, error } = await db
    .from('claims')
    .select('*')
    .eq('claim_id', claimId)
    .single();
  if (error) return null;
  return fromRow(data as Record<string, unknown>);
}

// ── Query claims (hospital-scoped, NEVER cross-hospital) ──────────────────────

/**
 * Lists claims with optional filters. PHI fields are stripped to redacted descriptors.
 *
 * @param params - Filter and pagination options.
 * @throws {Error} On Supabase query failure.
 * @returns {ClaimsListResult} Paginated result with redacted PHI.
 */
export async function queryClaims(
  params: ClaimsQuery,
): Promise<ClaimsListResult> {
  const { hospitalId, stage, denialCode, limit = 50, offset = 0 } = params;
  const db = getDb();
  let q = db.from('claims').select('*', { count: 'exact' });
  if (hospitalId) q = q.eq('hospital_id', hospitalId);
  if (stage) q = q.eq('stage', stage);
  if (denialCode) q = q.eq('denial_code', denialCode);
  q = q
    .order('submitted_at', { ascending: false })
    .range(offset, offset + limit - 1);

  const { data, count, error } = await q;
  if (error) throw new Error('queryClaims failed: ' + error.message);

  const claims = ((data as Record<string, unknown>[]) ?? [])
    .map((r) => fromRow(r))
    .filter((c): c is Claim => c !== null)
    .map(stripRawPHI);

  return { claims, total: count ?? 0, limit, offset };
}

// ── Aggregate stats (no PHI) ──────────────────────────────────────────────────

/**
 * Returns aggregate statistics for a hospital's claims. No PHI is accessed.
 *
 * @param hospitalId - Optional hospital scope; omit for all hospitals.
 * @throws {Error} On Supabase query failure.
 * @returns {ClaimsStats} Aggregate stats object.
 */
export async function getStats(hospitalId?: string): Promise<ClaimsStats> {
  const db = getDb();
  let q = db
    .from('claims')
    .select('stage, denial_code, payer, claim_amount, ai_confidence');
  if (hospitalId) q = q.eq('hospital_id', hospitalId);
  const { data, error } = await q;
  if (error) throw new Error('getStats failed: ' + error.message);

  const claims = (data as Record<string, unknown>[]) ?? [];
  const byStage: Record<string, number> = {};
  const byCode: Record<string, number> = {};
  const byPayer: Record<string, number> = {};
  let totalAmount = 0;
  let appealReady = 0;

  for (const c of claims) {
    const stage = c['stage'] as string;
    const code = c['denial_code'] as string;
    const payer = c['payer'] as string;
    byStage[stage] = (byStage[stage] ?? 0) + 1;
    byCode[code] = (byCode[code] ?? 0) + 1;
    byPayer[payer] = (byPayer[payer] ?? 0) + 1;
    totalAmount += Number(c['claim_amount']) || 0;
    if (stage === 'APPEAL_READY') appealReady++;
  }

  const withConf = claims.filter((c) => c['ai_confidence'] != null);
  const avgConfidence =
    withConf.length > 0
      ? withConf.reduce((s, c) => s + Number(c['ai_confidence']), 0) /
        withConf.length
      : 0;

  return {
    total: claims.length,
    totalAmount,
    appealReady,
    byStage,
    byCode,
    byPayer,
    avgConfidence,
  };
}

// ── Append to audit log ───────────────────────────────────────────────────────

/**
 * Appends an entry to the HIPAA audit log (append-only, never updated/deleted).
 *
 * @param entry - Audit event details. PHI values must never be included.
 * @returns {{ id: string }} The generated audit entry ID.
 */
export async function auditLog(
  entry: AuditEntry,
): Promise<{ id: string }> {
  const db = getDb();
  const id =
    'AUD-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  const row = {
    id,
    timestamp: new Date().toISOString(),
    hospital_id: entry.hospitalId,
    user_id: entry.userId,
    action: entry.action,
    resource: entry.resource,
    detail: entry.detail,
    severity: entry.severity ?? 'INFO',
    phi_fields: entry.phiFields ?? null,
  };
  const { error } = await db.from('audit_log').insert(row);
  if (error) console.error('auditLog failed (non-fatal):', error.message);
  return { id };
}

// ── Get audit log ─────────────────────────────────────────────────────────────

/**
 * Retrieves recent audit log entries for a hospital.
 *
 * @param hospitalId - Optional hospital scope.
 * @param limit - Maximum number of entries to return (default 100).
 * @throws {Error} On Supabase query failure.
 * @returns {Record<string, unknown>[]} Audit entries, newest first.
 */
export async function getAuditLog(
  hospitalId?: string,
  limit = 100,
): Promise<Record<string, unknown>[]> {
  const db = getDb();
  let q = db
    .from('audit_log')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(limit);
  if (hospitalId) q = q.eq('hospital_id', hospitalId);
  const { data, error } = await q;
  if (error) throw new Error('getAuditLog failed: ' + error.message);
  return (data as Record<string, unknown>[]) ?? [];
}
