-- ─────────────────────────────────────────────────────────────────────────────
-- NexusHealth Supabase Schema
-- Run this once in the Supabase SQL editor: dashboard.supabase.com → SQL Editor
-- ─────────────────────────────────────────────────────────────────────────────

-- Claims table
-- PHI fields (patient_name, patient_dob, etc.) are stored as JSONB encrypted blobs.
-- Non-PHI fields (payer, denial_code, stage, etc.) are plaintext for indexing/querying.
CREATE TABLE IF NOT EXISTS claims (
  claim_id        TEXT PRIMARY KEY,
  hospital_id     TEXT NOT NULL,
  hospital_name   TEXT,
  stage           TEXT NOT NULL DEFAULT 'RECEIVED',
  submitted_at    TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now(),
  payer           TEXT,
  denial_code     TEXT,
  denial_reason   TEXT,
  procedure_code  TEXT,
  procedure_name  TEXT,
  diagnosis_code  TEXT,
  diagnosis_name  TEXT,
  claim_amount    NUMERIC,
  ai_confidence   NUMERIC,
  appeal_deadline DATE,
  patient_token   TEXT,           -- SHA-256 anonymization token, safe to index
  provider_npi    TEXT,
  provider_name   TEXT,
  analysis_result JSONB,          -- AI analysis output (no PHI)
  routing         JSONB,          -- Payer portal, deadline, submission package
  appeal_letter   TEXT,           -- AI-generated appeal letter text

  -- PHI fields — AES-256-GCM encrypted JSONB blobs
  -- Each blob: { __phi, field, ciphertext, iv, authTag, algorithm, encryptedAt }
  -- HIPAA §164.312(a)(2)(iv) — Encryption and decryption
  patient_name    JSONB,
  patient_dob     JSONB,
  patient_mrn     JSONB,
  member_id       JSONB,
  service_date    JSONB,
  patient_address JSONB,
  patient_phone   JSONB
);

-- Row-level security enabled (enforced at app layer via hospitalId scoping)
ALTER TABLE claims ENABLE ROW LEVEL SECURITY;

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS claims_hospital_idx  ON claims(hospital_id);
CREATE INDEX IF NOT EXISTS claims_stage_idx     ON claims(stage);
CREATE INDEX IF NOT EXISTS claims_denial_idx    ON claims(denial_code);
CREATE INDEX IF NOT EXISTS claims_submitted_idx ON claims(submitted_at DESC);

-- ─────────────────────────────────────────────────────────────────────────────
-- Audit log table
-- Append-only. Never update or delete rows.
-- HIPAA §164.312(b) — Audit controls, 6-year retention requirement.
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_log (
  id          TEXT PRIMARY KEY,
  timestamp   TIMESTAMPTZ DEFAULT now(),
  hospital_id TEXT,
  user_id     TEXT,
  action      TEXT,          -- e.g. CLAIM_SUBMITTED, PHI_ACCESSED, ANALYSIS_COMPLETE
  resource    TEXT,          -- e.g. Claim/CLM-123
  detail      TEXT,
  severity    TEXT DEFAULT 'INFO',
  phi_fields  JSONB          -- list of PHI field names accessed (no values ever logged)
);

CREATE INDEX IF NOT EXISTS audit_hospital_idx  ON audit_log(hospital_id);
CREATE INDEX IF NOT EXISTS audit_action_idx    ON audit_log(action);
CREATE INDEX IF NOT EXISTS audit_timestamp_idx ON audit_log(timestamp DESC);

-- ─────────────────────────────────────────────────────────────────────────────
-- Claim submissions tracker
-- Records each payer submission and response for revenue tracking.
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS claim_submissions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id         TEXT REFERENCES claims(claim_id),
  hospital_id      TEXT NOT NULL,
  submitted_at     TIMESTAMPTZ DEFAULT now(),
  payer            TEXT,
  payer_portal     TEXT,
  method           TEXT DEFAULT 'online',   -- 'online', 'fax', 'mail'
  submitted_by     TEXT,
  payer_reference  TEXT,                     -- confirmation number from payer
  response_due     DATE,
  responded_at     TIMESTAMPTZ,
  outcome          TEXT,                     -- 'approved', 'denied', 'partial', 'pending'
  recovered_amount NUMERIC,
  nexus_fee        NUMERIC,                  -- 3% of recovered_amount
  fee_invoiced_at  TIMESTAMPTZ,
  fee_paid_at      TIMESTAMPTZ,
  notes            TEXT
);

CREATE INDEX IF NOT EXISTS submissions_claim_idx    ON claim_submissions(claim_id);
CREATE INDEX IF NOT EXISTS submissions_hospital_idx ON claim_submissions(hospital_id);
CREATE INDEX IF NOT EXISTS submissions_outcome_idx  ON claim_submissions(outcome);

-- ─────────────────────────────────────────────────────────────────────────────
-- Users table (for NextAuth.js authentication)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  hospital_id   TEXT NOT NULL,
  role          TEXT DEFAULT 'staff',   -- 'admin', 'staff', 'readonly'
  created_at    TIMESTAMPTZ DEFAULT now(),
  last_login    TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS users_hospital_idx ON users(hospital_id);
