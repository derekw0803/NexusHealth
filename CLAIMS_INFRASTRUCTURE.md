# NexusHealth — Claims Submission Infrastructure
## Full Process Runthrough, PHI Safeguarding & Data Flow

> Version 1.0 · March 2026 · nexushealth.io

---

## OVERVIEW

When a hospital submits a claim through NexusHealth, the data passes through
a 7-stage pipeline — from ingestion through AI analysis to appeal routing.
Every stage is mapped below with PHI handling, encryption boundaries, and
data destinations clearly identified.

---

## STAGE 0 — CLAIM ORIGINATION (Hospital EHR)

```
HOSPITAL EHR SYSTEM (Oracle Cerner / Epic / Meditech)
────────────────────────────────────────────────────────────
1. Patient is treated → encounter created in EHR
2. Coding team assigns ICD-10-CM diagnosis codes
3. Coding team assigns CPT procedure codes
4. Claim generated as FHIR R4 Claim resource OR CMS-1500 / UB-04 form
5. Hospital submits to NexusHealth via:
   POST /api/claims/submit
   Authorization: Bearer <hospital_jwt>
   Content-Type: application/fhir+json

   The FHIR Claim resource contains:
   - Patient demographics (PHI ⚠️)
   - Insurance member ID (PHI ⚠️)
   - Diagnosis codes (PHI in context ⚠️)
   - Procedure codes + dates (PHI in context ⚠️)
   - Provider NPI (public — not PHI)
   - Billing amounts

DATA IN TRANSIT: TLS 1.3 end-to-end
DATA SOURCE: Hospital intranet → Vercel Edge
AUTHENTICATION: SMART on FHIR JWT (hospital_id claim verified)
```

---

## STAGE 1 — INTAKE & VALIDATION

```
/api/claims/submit  (POST)
────────────────────────────────────────────────────────────
STEP 1.1 — Request authentication
  ├─ Verify Authorization header (JWT signed by NexusHealth CA)
  ├─ Extract hospital_id, user_id, scope from token
  ├─ Verify hospital has signed BAA (Business Associate Agreement)
  └─ Log access event to HIPAA audit trail

STEP 1.2 — Payload validation
  ├─ Validate FHIR R4 Claim resource structure
  ├─ Verify required fields present (patient, diagnosis, items)
  ├─ Check for duplicate claim (same patient + procedure + date)
  └─ Reject malformed payloads with 400 error (no PHI in error logs)

STEP 1.3 — PHI extraction and tagging
  ├─ Identify all 18 HIPAA PHI identifiers in the payload
  ├─ Tag each field with PHI classification
  └─ Prepare field-level encryption (see PHI MAP below)

STEP 1.4 — Claim assignment
  ├─ Generate unique claim ID: CLM-{timestamp}-{hospital_id}-{random}
  ├─ Assign pipeline stage: RECEIVED
  └─ Set SLA deadline (24h for denial analysis, 48h for appeal generation)

DATA AT REST: AES-256-GCM (PHI fields)
STORAGE: Claims Hub (PostgreSQL in production — in-memory for demo)
AUDIT: Every intake event logged with requestor identity + timestamp
```

---

## PHI IDENTIFICATION MAP

```
┌─────────────────────────────────────────────────────────────────────────┐
│  CLAIM FIELD              │ PHI?  │ HIPAA ID  │ HANDLING                │
├───────────────────────────┼───────┼───────────┼─────────────────────────┤
│  patient.name             │  YES  │  #1 Names │ AES-256 encrypted       │
│  patient.birthDate        │  YES  │  #3 Dates │ AES-256 encrypted       │
│  patient.address          │  YES  │  #4 Geo   │ AES-256 encrypted       │
│  patient.phone            │  YES  │  #5 Phone │ AES-256 encrypted       │
│  patient.MRN              │  YES  │  #12 MRN  │ AES-256 encrypted       │
│  insurance.memberId       │  YES  │  #11 Plan │ AES-256 encrypted       │
│  serviceDate              │  YES  │  #3 Dates │ AES-256 encrypted       │
│  diagnosis (ICD-10)       │ COND  │  —        │ Encrypted + linked to   │
│                           │       │           │ anonymized patient token │
│  procedure (CPT)          │ COND  │  —        │ Same as diagnosis        │
│  claimAmount              │ COND  │  —        │ Stored in plaintext;     │
│                           │       │           │ PHI only if linked to    │
│                           │       │           │ patient identity         │
│  provider.NPI             │  NO   │  —        │ Public registry — plain │
│  hospital.id              │  NO   │  —        │ Plain — not patient PHI │
│  denialCode               │  NO   │  —        │ Plain — operational data│
│  claimStatus              │  NO   │  —        │ Plain — operational data│
└───────────────────────────┴───────┴───────────┴─────────────────────────┘

COND = Conditional PHI — individually innocuous but PHI when linked to
       a specific identified patient. Encrypted at rest, linked via
       anonymized patient token (SHA-256 hash of MRN + hospital_id + salt).

ENCRYPTION KEY MANAGEMENT (Production):
  ├─ AES-256-GCM keys stored in AWS KMS (never in application code)
  ├─ Per-hospital key rotation every 90 days
  ├─ Key access requires hospital_id claim in JWT + IAM role
  └─ Decryption only permitted for:
       ├─ Authorized hospital staff (their own patients)
       ├─ NexusHealth compliance officer (audit only)
       └─ Patient themselves (via patient portal consent)
```

---

## STAGE 2 — CLAIMS HUB (Central Repository)

```
/api/claims/hub  (GET | query by hospital, status, date, denial code)
────────────────────────────────────────────────────────────
Every submitted claim lands in the Claims Hub — the centralized database
that serves as the single source of truth for all hospital claims.

STRUCTURE:
  ┌─────────────────────────────────────────────────────────────┐
  │  CLAIMS HUB DATABASE                                        │
  │                                                             │
  │  claims table:                                              │
  │  ├─ claimId           (PK, plaintext)                       │
  │  ├─ hospitalId        (plaintext, indexed)                  │
  │  ├─ pipelineStage     (plaintext, indexed)                  │
  │  ├─ submittedAt       (plaintext, indexed)                  │
  │  ├─ denialCode        (plaintext, indexed)                  │
  │  ├─ claimAmount       (plaintext — no patient link stored)  │
  │  ├─ patientToken      (SHA-256 anon token, indexed)         │
  │  ├─ phi_patientName   (AES-256-GCM encrypted blob)          │
  │  ├─ phi_dob           (AES-256-GCM encrypted blob)          │
  │  ├─ phi_mrn           (AES-256-GCM encrypted blob)          │
  │  ├─ phi_memberId      (AES-256-GCM encrypted blob)          │
  │  ├─ phi_serviceDate   (AES-256-GCM encrypted blob)          │
  │  ├─ phi_address       (AES-256-GCM encrypted blob)          │
  │  ├─ analysisResult    (JSON — no raw PHI)                   │
  │  ├─ appealLetter      (stored separately, access controlled)│
  │  └─ auditLog          (append-only, tamper-evident)         │
  │                                                             │
  │  INDEXES: hospitalId, pipelineStage, denialCode, submittedAt│
  │  BACKUP: Point-in-time recovery, 30-day retention           │
  │  LOCATION: Supabase (AWS us-east-1) — HIPAA BAA in place    │
  └─────────────────────────────────────────────────────────────┘

DATA ISOLATION:
  ├─ Row-level security: hospitals can only query their own claims
  ├─ NexusHealth staff see aggregate stats only (no PHI)
  ├─ Compliance officer sees audit log (no PHI content)
  └─ Patient sees their own records only (via patient token match)
```

---

## STAGE 3 — ANALYSIS PIPELINE

```
/api/claims/analyze  (POST — triggered after intake)
────────────────────────────────────────────────────────────
STEP 3.1 — Denial code classification
  ├─ Look up denial code in NexusHealth code library
  ├─ Classify: administrative | coverage | medical_necessity |
  │            bundling | routing | coordination | benefit_limit
  ├─ Assign appealability score (very_high | high | medium | low)
  └─ Calculate historical recovery rate for this code + payer pair

STEP 3.2 — Clinical validation
  ├─ Verify ICD-10 ↔ CPT code pairing validity (LCD/NCD lookup)
  ├─ Check for common billing errors (wrong modifier, missing NPI)
  ├─ Identify if denial is administrative (fastest to resolve)
  └─ Flag prior authorization requirement mismatches

STEP 3.3 — AI analysis (Claude Haiku)
  ├─ INPUT: denial code, procedure, diagnosis, payer, denial reason
  │   NOTE: PHI decrypted only within this function scope,
  │         never logged or stored in plaintext outside encrypted DB
  ├─ AI identifies: primary denial argument, regulatory citations,
  │                 required documentation, appeal strategy
  ├─ AI generates appeal letter (ready-to-submit)
  └─ Confidence score calculated from:
       ├─ Code category appealability
       ├─ Historical recovery rate (same code + payer)
       ├─ Clinical documentation completeness
       └─ AI confidence in argument strength

STEP 3.4 — Payer routing
  ├─ Determine submission method (portal / fax / EDI 837)
  ├─ Calculate appeal deadline (payer-specific, typically 90–180 days)
  ├─ Generate submission package (letter + supporting docs checklist)
  └─ Set follow-up reminder at day 30 (no response escalation)

STEP 3.5 — Result storage
  ├─ analysisResult stored in Claims Hub (no raw PHI in analysis JSON)
  ├─ appealLetter stored in encrypted object storage (S3/R2)
  │   with pre-signed URL (expires 1 hour — hospital use only)
  └─ pipelineStage updated: RECEIVED → ANALYZED → APPEAL_READY

DATA USED IN ANALYSIS (AI sees):
  ├─ Denial code (plain)
  ├─ Procedure code + name (plain)
  ├─ Diagnosis code + name (plain)
  ├─ Payer name (plain)
  ├─ Denial reason text (plain)
  ├─ Patient name [DECRYPTED TEMPORARILY for letter personalization]
  └─ Service date [DECRYPTED TEMPORARILY for letter accuracy]

  ⚠️  Patient name/date decrypted only for letter generation.
       Never passed to Anthropic in system prompt as stored data.
       Only in the per-request message. No Anthropic training on PHI.
       Sub-BAA with Anthropic required before production use.
```

---

## STAGE 4 — HOSPITAL DASHBOARD DELIVERY

```
/v2/claims-hub  (React page — hospital-authenticated)
────────────────────────────────────────────────────────────
STEP 4.1 — Authentication + authorization
  ├─ JWT verified, hospital_id extracted
  ├─ Row-level security applied: only this hospital's claims shown
  └─ Audit log entry created: user viewed claims dashboard

STEP 4.2 — Data delivery (what the hospital sees)
  ├─ Claim pipeline status (Received → Validated → Analyzing → Ready)
  ├─ Denial breakdown by code, payer, amount
  ├─ AI confidence scores per claim
  ├─ Appeal letter access (decrypted on-demand, pre-signed URL)
  ├─ Submission routing (portal URL, fax, deadline)
  └─ Revenue recovery projection

STEP 4.3 — What stays encrypted (hospital CANNOT see)
  ├─ Other hospitals' claims (row-level isolation)
  ├─ Raw encryption keys (KMS only)
  └─ NexusHealth internal analytics / model training data
```

---

## STAGE 5 — SUBMISSION TO PAYER

```
/api/claims/submit-appeal  (POST — future clearinghouse integration)
────────────────────────────────────────────────────────────
PRODUCTION INTEGRATION OPTIONS:
  ├─ Availity API (largest clearinghouse — supports most payers)
  ├─ Change Healthcare / Optum (EDI 837P/837I)
  ├─ Office Ally (cost-effective, independent practices)
  └─ Direct payer portal APIs (Aetna, BCBS, UHC have REST APIs)

SUBMISSION PAYLOAD:
  ├─ Original claim data (FHIR Claim or X12 837)
  ├─ Appeal letter (PDF or EDI 277CA attachment)
  ├─ Supporting documentation references
  └─ Acknowledgment tracking (EDI 999 acceptance confirmation)

STATUS TRACKING:
  ├─ Day 0:  Appeal submitted
  ├─ Day 1:  Acknowledgment received (EDI 999)
  ├─ Day 30: Follow-up trigger if no response
  ├─ Day 45: Escalate to external independent review
  └─ Day 60: Close / write-off decision
```

---

## COMPLETE DATA FLOW DIAGRAM

```
HOSPITAL EHR
    │
    │  FHIR R4 Claim Resource
    │  TLS 1.3 · JWT auth
    ▼
/api/claims/submit
    │
    ├─► HIPAA Audit Log (append-only)
    │
    ├─► PHI Extraction & AES-256 Encryption
    │   Patient Name ──────────────────► phi_patientName (encrypted)
    │   Date of Birth ─────────────────► phi_dob (encrypted)
    │   MRN ───────────────────────────► phi_mrn (encrypted)
    │   Member ID ─────────────────────► phi_memberId (encrypted)
    │   Service Date ──────────────────► phi_serviceDate (encrypted)
    │   Address ───────────────────────► phi_address (encrypted)
    │   Diagnosis+Procedure ───────────► linked via patient token
    │
    ├─► Claims Hub (PostgreSQL · AES-256 at rest)
    │   ├─ claimId, hospitalId, stage ── plaintext (operational)
    │   ├─ denialCode, amount ─────────── plaintext (no patient link)
    │   └─ PHI fields ────────────────── encrypted blobs
    │
    └─► /api/claims/analyze (triggered async)
            │
            ├─► Denial code lookup (local library)
            ├─► CPT ↔ ICD-10 validation
            │
            ├─► Claude Haiku (Anthropic API)
            │   INPUT: codes + denial reason (no stored PHI)
            │   PHI decrypted per-request for letter only
            │   OUTPUT: appeal letter + analysis JSON
            │
            ├─► Appeal stored → S3/R2 (encrypted · pre-signed URL)
            ├─► Analysis stored → Claims Hub (no raw PHI)
            └─► Stage updated → APPEAL_READY
                    │
                    ▼
            /v2/claims-hub  (Hospital Dashboard)
                    │
                    ├─► Hospital sees: pipeline status, confidence,
                    │                  denial breakdown, revenue at risk
                    └─► Hospital downloads: appeal letter (pre-signed URL)
                                           submission routing
                                           documentation checklist
                                │
                                ▼
                    Payer Portal / Clearinghouse
                    (Availity / Change Healthcare / EDI 837)
```

---

## COMPLIANCE CHECKPOINTS PER STAGE

| Stage | HIPAA Rule | Control |
|---|---|---|
| Transit (0→1) | §164.312(e)(1) | TLS 1.3, no PHI in URLs or logs |
| Intake (1) | §164.312(a)(1) | JWT auth, BAA verification, unique user IDs |
| Storage (2) | §164.312(a)(2) | AES-256-GCM, KMS key management, field-level encryption |
| Analysis (3) | §164.308(a)(3) | PHI decrypted in memory only, not logged, sub-BAA with Anthropic |
| Access (4) | §164.312(b) | Full audit log, row-level isolation, session timeout 15 min |
| Breach | §164.400 | 60-day detection, 72-hour notification to covered entity |

---

## FILES IMPLEMENTING THIS INFRASTRUCTURE

| File | Role |
|---|---|
| `src/lib/claimsStore.js` | In-memory claims repository (replaces PostgreSQL in demo) |
| `src/app/api/claims/submit/route.js` | Intake: validate, PHI tag, encrypt, queue |
| `src/app/api/claims/hub/route.js` | Repository: GET claims, filter, aggregate stats |
| `src/app/api/claims/analyze/route.js` | AI analysis pipeline: deny codes, Claude, appeal gen |
| `src/app/v2/claims-hub/page.js` | Visual ops dashboard: pipeline, PHI indicators, appeals |

*Last updated: March 2026 | NexusHealth Inc.*
