# NexusHealth — System Architecture

> Generated March 2026 | Last updated with integration roadmap

---

```
╔══════════════════════════════════════════════════════════════════════════════════════╗
║                           NEXUSHEALTH — SYSTEM ARCHITECTURE                        ║
║              AI-Native Health Records + Claims Denial Recovery Platform             ║
╚══════════════════════════════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 1. DUAL-SIDED PLATFORM — THE CORE PURPOSE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

         PATIENTS (B2C)                          HOSPITALS (B2B)
         ───────────────                          ────────────────
         Problem:                                 Problem:
         Records fragmented across                22% claim denial rate
         5+ providers                             $260B/yr in write-offs
                                                  Manual recovery process

         Solution:                                Solution:
         Unified health record                    AI-powered denial detection,
         vault across all EHRs                    appeal generation & submission

              │                                        │
              └──────────────────┬─────────────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │       NEXUSHEALTH        │
                    │   Data Network Effect:   │
                    │  Patient data improves   │
                    │  denial prediction model │
                    │  Hospital data improves  │
                    │  patient record quality  │
                    └─────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 2. CURRENT API INFRASTRUCTURE (LIVE)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ┌──────────────────────────────────────────────────────────────────────────────┐
  │  CLIENT LAYER                                                                │
  │  ┌─────────────────────────┐       ┌──────────────────────────────────┐     │
  │  │  nexushealth.io (Web)   │       │  Expo React Native (Mobile)      │     │
  │  │  Next.js 15 SPA         │       │  iOS / Android                   │     │
  │  │  dangerouslySetHTML     │       │  PatientScreen, HospitalScreen   │     │
  │  │  NexusAIChat overlay    │       │  ChatScreen, MoreScreen          │     │
  │  └──────────┬──────────────┘       └─────────────┬────────────────────┘     │
  └─────────────┼─────────────────────────────────────┼────────────────────────┘
                │ HTTPS                               │ HTTPS → API_BASE
                ▼                                     ▼
  ┌──────────────────────────────────────────────────────────────────────────────┐
  │  VERCEL EDGE NETWORK  (nexushealth-9sblcgy0b-*.vercel.app)                  │
  │                                                                              │
  │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────────────┐  │
  │  │  /api/chat       │  │  /api/contact    │  │  /api/search             │  │
  │  │                  │  │                  │  │                          │  │
  │  │  Agentic AI loop │  │  AI email router │  │  Global provider lookup  │  │
  │  │  8-turn max      │  │  + Resend email  │  │  100 hospitals           │  │
  │  │  6 tools         │  │                  │  │  35 physicians           │  │
  │  │  Memory inject   │  │  Rule-based      │  │  Scoring algorithm       │  │
  │  │  2048 tokens     │  │  fallback        │  │  FHIR/Pilot badges       │  │
  │  └────────┬─────────┘  └────────┬─────────┘  └──────────────────────────┘  │
  └───────────┼────────────────────┼──────────────────────────────────────────┘
              │                    │
              ▼                    ▼
  ┌───────────────────┐   ┌────────────────────┐
  │  ANTHROPIC API    │   │  RESEND API         │
  │                   │   │                    │
  │  claude-haiku-    │   │  Routes email to:  │
  │  4-5-20251001     │   │  support@          │
  │                   │   │  nexushealth.io    │
  │  Tools:           │   │                   │
  │  • remember_ctx   │   │  Subject tags:     │
  │  • calculate_roi  │   │  [HOSPITAL]        │
  │  • get_medical    │   │  [PATIENT]         │
  │  • request_demo   │   │  [INVESTOR]        │
  │  • check_ehr      │   │  [PRESS] etc.      │
  │  • escalate       │   │                   │
  └───────────────────┘   └────────────────────┘

  SESSION MEMORY FLOW:
  ┌─────────────────────────────────────────────────────────────────┐
  │  User types message                                             │
  │       │                                                         │
  │       ▼                                                         │
  │  { messages, memory: {name, role, hospital, ...} }  ──POST──►  │
  │       │                                               /api/chat │
  │       │  ◄── { reply, updatedMemory, toolResults } ──────────  │
  │       ▼                                                         │
  │  localStorage (web) / React state (mobile)                      │
  │  🧠 badge shows count of stored facts                           │
  │  Memory injected into system prompt next request                │
  └─────────────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 3. EHR SYSTEM INTEGRATION (Current State → Target State)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  CURRENT (Simulated / Pilot)          TARGET (Full Integration)
  ─────────────────────────────        ──────────────────────────────────────
  Mock FHIR data in UI                 Live bidirectional FHIR R4 connections
  5 Oracle Cerner pilot hospitals      All major EHRs via SMART on FHIR

  FHIR R4 INTEGRATION ARCHITECTURE:

  ┌──────────────────────────────────────────────────────────────────────────────┐
  │                         EHR ECOSYSTEM                                        │
  │                                                                              │
  │  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────────────────┐    │
  │  │  Oracle Cerner  │  │  Epic MyChart   │  │  Meditech / Allscripts   │    │
  │  │  (5 pilots)     │  │  (40% US market)│  │  (community hospitals)   │    │
  │  │                 │  │                 │  │                          │    │
  │  │  FHIR R4 API ──┼──►               ──┼──►                       ──┼──►  │
  │  └─────────────────┘  └─────────────────┘  └──────────────────────────┘    │
  │           │                    │                        │                   │
  └───────────┼────────────────────┼────────────────────────┼───────────────────┘
              │                    │                        │
              └────────────────────┼────────────────────────┘
                                   │  SMART on FHIR OAuth2
                                   ▼
  ┌──────────────────────────────────────────────────────────────────────────────┐
  │  NEXUSHEALTH FHIR GATEWAY  (/api/fhir)                                       │
  │                                                                              │
  │  ┌──────────────────────────────────────────────────────────────────────┐   │
  │  │  FHIR R4 Resource Handlers                                           │   │
  │  │  Patient  │  Condition  │  Observation  │  MedicationRequest         │   │
  │  │  Claim    │  Coverage   │  ExplanationOfBenefit  │  DocumentRef      │   │
  │  └──────────────────────────────────────────────────────────────────────┘   │
  │                                                                              │
  │  ┌──────────────────────────┐   ┌────────────────────────────────────────┐  │
  │  │  PATIENT RECORD VAULT    │   │  HOSPITAL CLAIMS ENGINE (/api/claims)  │  │
  │  │                          │   │                                        │  │
  │  │  Normalize → FHIR R4     │   │  Ingest claim → CMS-1500 / UB-04      │  │
  │  │  De-duplicate records    │   │  Parse denial code (CO-4, CO-16, etc.) │  │
  │  │  Timeline assembly       │   │  AI generates appeal letter            │  │
  │  │  Consent management      │   │  Route to payer portal                 │  │
  │  │  Sharing + access log    │   │  Track appeal status                   │  │
  │  └──────────────────────────┘   └────────────────────────────────────────┘  │
  └──────────────────────────────────────────────────────────────────────────────┘

  DATA STANDARDS USED:
  ┌───────────────┬────────────────────────────────────────────────────────┐
  │  FHIR R4      │  Primary interoperability standard (ONC mandated)      │
  │  HL7 v2       │  Legacy hospital messaging (ADT, ORU, ORM)             │
  │  CMS-1500     │  Professional claim form (physician billing)            │
  │  UB-04        │  Institutional claim form (hospital billing)            │
  │  ICD-10-CM    │  Diagnosis codes                                        │
  │  CPT          │  Procedure codes                                        │
  │  SNOMED-CT    │  Clinical terminology                                   │
  │  LOINC        │  Lab result codes                                       │
  │  NDC          │  Drug/medication codes                                  │
  └───────────────┴────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 4. HIPAA COMPLIANCE & LEGAL ARCHITECTURE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ENTITIES & RELATIONSHIPS:

  ┌──────────────────┐   BAA Required   ┌────────────────────────────────────────┐
  │  HOSPITALS       │ ◄──────────────► │  NEXUSHEALTH INC.                      │
  │  (Covered Entity)│                  │  (Business Associate)                  │
  └──────────────────┘                  │                                        │
                                        │  Sub-BAA Required with:               │
  ┌──────────────────┐   BAA Required   │  • Anthropic (AI processing PHI)       │
  │  PATIENTS        │ ◄──────────────► │  • Vercel (hosting PHI)                │
  │  (Data Subject)  │                  │  • AWS/cloud storage                   │
  └──────────────────┘                  │  • Resend (email with PHI)             │
                                        └────────────────────────────────────────┘

  PHI DATA FLOW & CONTROLS:

  ┌──────────────────────────────────────────────────────────────────────────────┐
  │  PHI LIFECYCLE                                                               │
  │                                                                              │
  │  COLLECT           TRANSMIT           STORE              ACCESS              │
  │  ──────────        ─────────          ──────             ──────              │
  │  Consent form      TLS 1.3            AES-256            RBAC                │
  │  Auth via          HTTPS only         encrypted          Audit log           │
  │  SMART OAuth2      No PHI in          at rest            MFA required        │
  │  Patient signs     URL params         Field-level        Session timeout     │
  │  authorization     No PHI in          encryption         IP allowlist        │
  │                    logs               for SSN/DOB        (hospital)          │
  └──────────────────────────────────────────────────────────────────────────────┘

  HIPAA SAFEGUARDS:
  ┌──────────────────────┬────────────────────────────────────────────────────┐
  │  Administrative      │  HIPAA Privacy Officer appointed                   │
  │                      │  Workforce training (annual)                        │
  │                      │  BAA with every vendor touching PHI                 │
  │                      │  Incident response plan (72hr breach notice)        │
  ├──────────────────────┼────────────────────────────────────────────────────┤
  │  Physical            │  Vercel / AWS SOC 2 certified data centers          │
  │                      │  No PHI on local dev machines                       │
  │                      │  Remote wipe policy for employee devices            │
  ├──────────────────────┼────────────────────────────────────────────────────┤
  │  Technical           │  AES-256 encryption at rest                         │
  │                      │  TLS 1.3 in transit                                 │
  │                      │  Unique user IDs + MFA                              │
  │                      │  Automatic logoff after 15 min                      │
  │                      │  Full audit trail (who accessed what, when)         │
  └──────────────────────┴────────────────────────────────────────────────────┘

  COMPLIANCE CERTIFICATION TIMELINE:
  ┌──────────────────────────────────────────────────────────────────────────────┐
  │                                                                              │
  │  NOW          Month 2      Month 4-6    Month 10-14   Month 18+             │
  │   │               │            │             │             │                │
  │   ▼               ▼            ▼             ▼             ▼                │
  │  BAA           HIPAA        SOC 2         SOC 2         HITRUST             │
  │  Template      Risk         Type I        Type II       CSF                 │
  │  Drafted       Assessment   ($15-30K)     ($30-60K)     ($60-200K)          │
  │  $2K attorney  Completed    Vanta         Vanta         Enterprise          │
  │                             automated     audit         required            │
  │                                                                              │
  │  Legal Docs Required:                                                        │
  │  • BAA (Business Associate Agreement) — hospital sign before any data       │
  │  • Privacy Policy — HIPAA compliant, patient-facing                         │
  │  • Terms of Service — liability limitations, data use                       │
  │  • Data Processing Agreement — GDPR if EU users                             │
  │  • Acceptable Use Policy — hospital staff                                   │
  └──────────────────────────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 5. PATH TO FULL SYSTEM INTEGRATION (ROADMAP)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  PHASE 0 — NOW (Complete)
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │  ✓ Next.js web app live on Vercel                                           │
  │  ✓ Expo React Native mobile app                                             │
  │  ✓ NexusAI chat (Claude Haiku, agentic, memory)                             │
  │  ✓ /api/chat  /api/contact  /api/search                                     │
  │  ✓ Simulated patient portal (UI/UX mockup)                                  │
  │  ✓ Simulated hospital dashboard (UI/UX mockup)                              │
  │  ✓ Global provider search (100 hospitals, 35 physicians)                    │
  └─────────────────────────────────────────────────────────────────────────────┘

  PHASE 1 — PRE-SEED (Months 1-3)
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │  Delaware C-Corp incorporation                                              │
  │  HIPAA BAA template drafted by attorney                                     │
  │  Vanta SOC 2 evidence collection started                                    │
  │  Real auth layer: Auth0 / Clerk with MFA                                    │
  │  PostgreSQL database with field-level encryption (Supabase or PlanetScale)  │
  │  Sign LOI with 1 Oracle Cerner pilot hospital                               │
  │  Oracle Cerner FHIR R4 sandbox credentials obtained                         │
  │  /api/fhir endpoint: read Patient + Condition + Observation resources       │
  └─────────────────────────────────────────────────────────────────────────────┘

  PHASE 2 — SEED (Months 4-9)
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │  SOC 2 Type I certification                                                  │
  │  Live FHIR data pull from pilot hospital (read-only)                        │
  │  Claims ingestion pipeline: parse CMS-1500 / UB-04                          │
  │  AI denial detection: Claude analyzes denial codes, generates appeal        │
  │  Payer portal integration (1 payer: Aetna or BCBS)                         │
  │  Patient consent management system                                           │
  │  Audit log infrastructure (who accessed what record, when)                  │
  │  HIPAA breach notification workflow                                          │
  │  2nd + 3rd pilot hospitals onboarded                                        │
  └─────────────────────────────────────────────────────────────────────────────┘

  PHASE 3 — SERIES A (Months 10-18)
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │  SOC 2 Type II certification                                                 │
  │  Epic FHIR R4 integration (adds 40% of US hospitals)                       │
  │  Bidirectional sync: write approved records back to EHR                     │
  │  Prior auth automation: submit to payer + track status                      │
  │  Multi-payer integrations (Aetna, BCBS, UnitedHealth, Cigna, Humana)       │
  │  Patient iOS + Android app in App Store / Play Store                        │
  │  HL7 v2 ADT feed processing for real-time patient events                   │
  │  Prescription data: SureScripts integration                                 │
  │  Lab data: Quest Diagnostics / LabCorp FHIR APIs                           │
  └─────────────────────────────────────────────────────────────────────────────┘

  PHASE 4 — SCALE (18+ Months)
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │  HITRUST CSF certification (enterprise health systems)                      │
  │  ONC Health IT Certification (federal/CMS incentives)                       │
  │  Meditech, Allscripts, athenahealth integrations                            │
  │  CommonWell / Carequality network membership (national record exchange)     │
  │  Direct Secure Messaging (DirectTrust accreditation)                        │
  │  CMS Blue Button 2.0 (Medicare patient records)                             │
  │  Real-time denial prediction (pre-submission AI)                            │
  │  Population health analytics (de-identified, consented)                    │
  │  International: NHS (UK), provincial health (Canada)                        │
  └─────────────────────────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 6. FULL PRODUCTION ARCHITECTURE (Target State)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  ┌─── PATIENTS ────┐                              ┌─── HOSPITALS ───┐
  │  iOS / Android  │                              │  Hospital Admin  │
  │  Web App        │                              │  CFO Dashboard   │
  │  Provider search│                              │  Claims Queue    │
  └────────┬────────┘                              └────────┬─────────┘
           │ HTTPS + JWT                                    │ HTTPS + JWT + IP
           ▼                                                ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │  API GATEWAY  (Vercel Edge / AWS API Gateway)                                │
  │  Rate limiting │ Auth middleware │ Request validation │ Audit logging       │
  ├──────────────┬──────────────┬───────────────┬─────────────────────────────┤
  │  /api/chat   │  /api/fhir   │  /api/claims  │  /api/search  /api/contact  │
  └──────┬───────┴──────┬───────┴───────┬───────┴─────────────────────────────┘
         │              │               │
         ▼              ▼               ▼
  ┌─────────────┐ ┌──────────────┐ ┌──────────────────────────────────────────┐
  │  Anthropic  │ │  FHIR        │ │  CLAIMS ENGINE                           │
  │  Claude API │ │  Gateway     │ │                                          │
  │             │ │              │ │  Ingest → Parse → Deny Code Lookup       │
  │  AI Chat    │ │  Oracle      │ │  AI Appeal Generation (Claude Haiku)     │
  │  Denial     │ │  Cerner      │ │  Payer Portal Submission                 │
  │  Appeals    │ │  Epic        │ │  Status Tracking                         │
  │  ROI Calc   │ │  Meditech    │ │  CFO Reporting                           │
  └─────────────┘ │  (FHIR R4)  │ └──────────────────────────────────────────┘
                  └──────┬───────┘
                         │
                         ▼
  ┌──────────────────────────────────────────────────────────────────────────────┐
  │  DATA LAYER                                                                  │
  │                                                                              │
  │  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────────────────┐   │
  │  │  PostgreSQL      │  │  Redis Cache    │  │  Object Storage           │   │
  │  │  (Supabase)      │  │  (Upstash)      │  │  (AWS S3 / R2)            │   │
  │  │                  │  │                 │  │                          │   │
  │  │  PHI: AES-256    │  │  Session data   │  │  DICOM images             │   │
  │  │  Patient records │  │  Search cache   │  │  PDF claim files          │   │
  │  │  Claims + appeals│  │  Rate limit     │  │  Appeal letters           │   │
  │  │  Audit logs      │  │  counters       │  │  Signed BAAs              │   │
  │  │  User accounts   │  │                 │  │  Lab PDFs                 │   │
  │  └─────────────────┘  └─────────────────┘  └──────────────────────────┘   │
  └──────────────────────────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 7. REVENUE FLOW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  Hospital  ──$8K–$35K/mo──►  NexusHealth  ◄──$9.99/mo──  Patient
  (SaaS)                       (Platform)                  (Premium)
     │                              │
     │  Future streams:             │
     │  2–5% of recovered claims    │
     └──────────────────────────────┘
               Path to $2.4M ARR by Month 18
               (20 hospital clients @ avg $10K/mo + 40K patients @ 2% conversion)
```

---

## API Routes (Live)

| Route | Method | Purpose |
|---|---|---|
| `/api/chat` | POST | Agentic AI assistant (Claude Haiku, 8-turn loop, session memory) |
| `/api/contact` | POST | AI email routing + Resend delivery to 9 departments |
| `/api/search` | GET | Global provider search (100 hospitals, 35 physicians) |
| `/api/fhir` | GET | FHIR R4 gateway — Patient, Condition, Observation, MedicationRequest, Claim |
| `/api/claims` | POST | AI claims denial analysis + appeal letter generation |

## Key Files

| File | Purpose |
|---|---|
| `src/app/page.js` | Main SPA (~5100 lines, bodyHTML template literal + NexusAIChat component) |
| `src/app/globals.css` | All styles (`.nai-*` AI chat, `.ps-*` provider search) |
| `src/app/v2/page.js` | Integration mockup — auth wall + live FHIR + AI claims engine |
| `src/app/api/chat/route.js` | Agentic AI chat backend |
| `src/app/api/contact/route.js` | AI email router |
| `src/app/api/search/route.js` | Global provider search |
| `src/app/api/fhir/route.js` | FHIR R4 gateway (simulated Oracle Cerner) |
| `src/app/api/claims/route.js` | Claims engine with AI appeal generation |

*Last updated: March 2026 | nexushealth.io*
