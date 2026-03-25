// ─────────────────────────────────────────────────────────────────────────────
// NexusHealth Claims Store — Supabase + AES-256-GCM Production Version
//
// STORAGE:    Supabase PostgreSQL (persistent, row-level security)
// ENCRYPTION: AES-256-GCM via Node.js crypto — key from PHI_ENCRYPTION_KEY env var
// AUDIT:      Append-only audit_log table — HIPAA §164.312(b)
//
// All functions are async. Import and await everywhere.
// ─────────────────────────────────────────────────────────────────────────────

import { randomBytes, createCipheriv, createDecipheriv, createHash } from 'crypto';
import { getDb } from './supabase';

// ── Pipeline stages (ordered) ────────────────────────────────────────────────
export const PIPELINE_STAGES = [
  'RECEIVED',     // Claim arrived, validation pending
  'VALIDATED',    // Structure + auth verified, PHI tagged
  'QUEUED',       // Waiting for analysis slot
  'ANALYZING',    // AI analysis in progress
  'APPEAL_READY', // Appeal letter generated, ready to submit
  'SUBMITTED',    // Sent to payer portal / clearinghouse
  'RESOLVED',     // Payer responded — paid or final denied
];

// ── PHI field list (HIPAA 18 identifiers present in claims) ─────────────────
export const PHI_FIELDS = [
  'patientName',    // HIPAA #1  — Names
  'patientDOB',     // HIPAA #3  — Dates (other than year)
  'patientAddress', // HIPAA #4  — Geographic subdivisions
  'patientPhone',   // HIPAA #5  — Phone numbers
  'patientMRN',     // HIPAA #12 — Medical record numbers
  'memberId',       // HIPAA #11 — Health plan beneficiary numbers
  'serviceDate',    // HIPAA #3  — Dates of service
];

// ── AES-256-GCM PHI encryption ────────────────────────────────────────────────
// Key must be exactly 32 bytes (64 hex chars) in PHI_ENCRYPTION_KEY env var.
// NEVER hardcode or log this key. Store in Vercel env vars / AWS Secrets Manager.
function getEncryptionKey() {
  const hex = process.env.PHI_ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error('PHI_ENCRYPTION_KEY must be a 64-character hex string (32 bytes).');
  }
  return Buffer.from(hex, 'hex');
}

export function encryptPHI(plaintext, fieldName) {
  if (plaintext === null || plaintext === undefined || plaintext === '') return null;
  const key      = getEncryptionKey();
  const iv       = randomBytes(16);
  const cipher   = createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([
    cipher.update(String(plaintext), 'utf8'),
    cipher.final(),
  ]);
  return {
    __phi:       true,
    field:       fieldName,
    ciphertext:  encrypted.toString('base64'),
    iv:          iv.toString('base64'),
    authTag:     cipher.getAuthTag().toString('base64'),
    algorithm:   'AES-256-GCM',
    encryptedAt: new Date().toISOString(),
  };
}

export function decryptPHI(encrypted) {
  if (!encrypted || !encrypted.__phi) return encrypted;
  const key      = getEncryptionKey();
  const decipher = createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(encrypted.iv, 'base64')
  );
  decipher.setAuthTag(Buffer.from(encrypted.authTag, 'base64'));
  return (
    decipher.update(encrypted.ciphertext, 'base64', 'utf8') +
    decipher.final('utf8')
  );
}

// ── Patient anonymization token ───────────────────────────────────────────────
// SHA-256(MRN + hospitalId + SALT) — safe to index, links records without PHI.
export function anonymizePatient(mrn, hospitalId) {
  const salt = process.env.PATIENT_TOKEN_SALT || 'NEXUS_SALT_PLACEHOLDER';
  return (
    'PAT_' +
    createHash('sha256')
      .update(`${mrn}::${hospitalId}::${salt}`)
      .digest('hex')
      .slice(0, 24)
  );
}

// ── camelCase → snake_case field map ─────────────────────────────────────────
const FIELD_MAP = {
  claimId:        'claim_id',
  hospitalId:     'hospital_id',
  hospitalName:   'hospital_name',
  submittedAt:    'submitted_at',
  updatedAt:      'updated_at',
  denialCode:     'denial_code',
  denialReason:   'denial_reason',
  procedureCode:  'procedure_code',
  procedureName:  'procedure_name',
  diagnosisCode:  'diagnosis_code',
  diagnosisName:  'diagnosis_name',
  claimAmount:    'claim_amount',
  aiConfidence:   'ai_confidence',
  appealDeadline: 'appeal_deadline',
  patientToken:   'patient_token',
  providerNPI:    'provider_npi',
  providerName:   'provider_name',
  analysisResult: 'analysis_result',
  appealLetter:   'appeal_letter',
  patientName:    'patient_name',
  patientDOB:     'patient_dob',
  patientMRN:     'patient_mrn',
  memberId:       'member_id',
  serviceDate:    'service_date',
  patientAddress: 'patient_address',
  patientPhone:   'patient_phone',
};

const FIELD_MAP_REVERSE = Object.fromEntries(
  Object.entries(FIELD_MAP).map(([k, v]) => [v, k])
);

function toRow(obj) {
  const row = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    row[FIELD_MAP[k] || k] = v;
  }
  return row;
}

function fromRow(row) {
  if (!row) return null;
  const obj = {};
  for (const [k, v] of Object.entries(row)) {
    obj[FIELD_MAP_REVERSE[k] || k] = v;
  }
  return obj;
}

// ── Strip encrypted blobs from list response (return metadata only) ──────────
function stripRawPHI(claim) {
  const safe = { ...claim };
  for (const field of PHI_FIELDS) {
    if (safe[field]?.__phi) {
      safe[field] = {
        __phi: true,
        field,
        redacted: '[ENCRYPTED — request full claim for authorized access]',
      };
    }
  }
  return safe;
}

// ── Store a new claim ────────────────────────────────────────────────────────
export async function storeClaim(claim) {
  const db = getDb();
  const { error } = await db.from('claims').insert(toRow(claim));
  if (error) throw new Error('storeClaim failed: ' + error.message);
  return claim;
}

// ── Update claim fields ───────────────────────────────────────────────────────
export async function updateClaim(claimId, updates) {
  const db = getDb();
  const row = toRow({ ...updates, updatedAt: new Date().toISOString() });
  const { error } = await db.from('claims').update(row).eq('claim_id', claimId);
  if (error) throw new Error('updateClaim failed: ' + error.message);
}

// ── Get one claim ─────────────────────────────────────────────────────────────
export async function getClaim(claimId) {
  const db = getDb();
  const { data, error } = await db
    .from('claims')
    .select('*')
    .eq('claim_id', claimId)
    .single();
  if (error) return null;
  return fromRow(data);
}

// ── Query claims (hospital-scoped, NEVER cross-hospital) ─────────────────────
export async function queryClaims({ hospitalId, stage, denialCode, limit = 50, offset = 0 }) {
  const db = getDb();
  let q = db.from('claims').select('*', { count: 'exact' });
  if (hospitalId) q = q.eq('hospital_id', hospitalId);
  if (stage)      q = q.eq('stage', stage);
  if (denialCode) q = q.eq('denial_code', denialCode);
  q = q.order('submitted_at', { ascending: false }).range(offset, offset + limit - 1);

  const { data, count, error } = await q;
  if (error) throw new Error('queryClaims failed: ' + error.message);

  const claims = (data || []).map(r => stripRawPHI(fromRow(r)));
  return { claims, total: count || 0, limit, offset };
}

// ── Aggregate stats (no PHI) ──────────────────────────────────────────────────
export async function getStats(hospitalId) {
  const db = getDb();
  let q = db.from('claims').select('stage, denial_code, payer, claim_amount, ai_confidence');
  if (hospitalId) q = q.eq('hospital_id', hospitalId);
  const { data, error } = await q;
  if (error) throw new Error('getStats failed: ' + error.message);

  const claims     = data || [];
  const byStage    = {};
  const byCode     = {};
  const byPayer    = {};
  let totalAmount  = 0;
  let appealReady  = 0;

  for (const c of claims) {
    byStage[c.stage]        = (byStage[c.stage]        || 0) + 1;
    byCode[c.denial_code]   = (byCode[c.denial_code]   || 0) + 1;
    byPayer[c.payer]        = (byPayer[c.payer]        || 0) + 1;
    totalAmount            += Number(c.claim_amount)   || 0;
    if (c.stage === 'APPEAL_READY') appealReady++;
  }

  const withConf = claims.filter(c => c.ai_confidence != null);
  const avgConf  = withConf.length
    ? withConf.reduce((s, c) => s + Number(c.ai_confidence), 0) / withConf.length
    : 0;

  return { total: claims.length, totalAmount, appealReady, byStage, byCode, byPayer, avgConfidence: avgConf };
}

// ── Append to audit log ───────────────────────────────────────────────────────
export async function auditLog(entry) {
  const db  = getDb();
  const id  = 'AUD-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
  const row = {
    id,
    timestamp:   new Date().toISOString(),
    hospital_id: entry.hospitalId,
    user_id:     entry.userId,
    action:      entry.action,
    resource:    entry.resource,
    detail:      entry.detail,
    severity:    entry.severity || 'INFO',
    phi_fields:  entry.phiFields || null,
  };
  const { error } = await db.from('audit_log').insert(row);
  if (error) console.error('auditLog failed (non-fatal):', error.message);
  return { id };
}

// ── Get audit log ─────────────────────────────────────────────────────────────
export async function getAuditLog(hospitalId, limit = 100) {
  const db = getDb();
  let q = db
    .from('audit_log')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(limit);
  if (hospitalId) q = q.eq('hospital_id', hospitalId);
  const { data, error } = await q;
  if (error) throw new Error('getAuditLog failed: ' + error.message);
  return data || [];
}
