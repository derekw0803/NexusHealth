/**
 * Claims domain types for NexusHealth.
 * Mirrors the Supabase `claims` and `audit_log` table schemas.
 */

/** Ordered pipeline stages for a claim. */
export type ClaimStage =
  | 'RECEIVED'
  | 'VALIDATED'
  | 'QUEUED'
  | 'ANALYZING'
  | 'APPEAL_READY'
  | 'SUBMITTED'
  | 'RESOLVED';

/** X12 denial reason codes supported by the claims engine. */
export type DenialCode =
  | 'CO-4'
  | 'CO-16'
  | 'CO-22'
  | 'CO-50'
  | 'CO-97'
  | 'CO-109'
  | 'CO-119'
  | 'PR-1'
  | 'PR-2'
  | 'OA-18'
  | 'MA-04'
  | 'MA-130'
  | string;

/**
 * An encrypted PHI field blob stored as JSONB in Supabase.
 * The `__phi` flag distinguishes encrypted objects from plain values.
 */
export interface PHIField {
  __phi: true;
  field: string;
  ciphertext: string;
  iv: string;
  authTag: string;
  algorithm: 'AES-256-GCM';
  encryptedAt: string;
}

/** Redacted descriptor returned in list responses (PHI not decrypted). */
export interface RedactedPHIField {
  __phi: true;
  field: string;
  redacted: string;
}

/** AI analysis result stored alongside the claim. */
export interface AnalysisResult {
  denialCategory: string;
  appealability: 'low' | 'medium' | 'high' | 'very_high';
  clinicalValidation: { valid: boolean; note: string | null };
  fastTrack: boolean;
  primaryArgument: string;
  regulatoryCitations: string[];
  suggestedDocumentation: string[];
  escalationPath: string;
  estimatedResolutionDays: number;
  analyzedAt: string;
  model: string;
}

/** Payer portal and submission routing info. */
export interface ClaimRouting {
  payer: string;
  payerPortal: string;
  electronic: boolean;
  appealDeadline: string;
  deadlineDays: number;
  submissionPackage: string[];
}

/** Full claim record (camelCase — converted to/from snake_case for DB). */
export interface Claim {
  claimId: string;
  hospitalId: string;
  hospitalName: string;
  stage: ClaimStage;
  submittedAt: string;
  updatedAt: string;
  payer: string;
  denialCode: DenialCode;
  denialReason: string;
  procedureCode: string;
  procedureName: string;
  diagnosisCode: string;
  diagnosisName: string;
  claimAmount: number;
  aiConfidence: number | null;
  appealDeadline: string | null;
  patientToken: string;
  providerNPI: string;
  providerName: string;
  analysisResult: AnalysisResult | null;
  appealLetter: string | null;
  routing: ClaimRouting | null;
  patientName: PHIField | RedactedPHIField | null;
  patientDOB: PHIField | RedactedPHIField | null;
  patientMRN: PHIField | RedactedPHIField | null;
  memberId: PHIField | RedactedPHIField | null;
  serviceDate: PHIField | RedactedPHIField | null;
  patientAddress: PHIField | RedactedPHIField | null;
  patientPhone: PHIField | RedactedPHIField | null;
}

/** Input for submitting a new claim (before PHI encryption). */
export interface ClaimInput {
  hospitalId: string;
  hospitalName?: string;
  patientName: string;
  patientDOB: string;
  patientMRN: string;
  patientAddress?: string;
  patientPhone?: string;
  memberId?: string;
  serviceDate?: string;
  payer: string;
  denialCode: DenialCode;
  denialReason?: string;
  procedureCode: string;
  procedureName?: string;
  diagnosisCode: string;
  diagnosisName?: string;
  claimAmount: number | string;
  providerNPI?: string;
  providerName?: string;
  appealDeadline?: string;
  submittedBy?: string;
}

/** Query parameters for listing claims. */
export interface ClaimsQuery {
  hospitalId?: string;
  stage?: ClaimStage;
  denialCode?: DenialCode;
  limit?: number;
  offset?: number;
}

/** Paginated claims list result. */
export interface ClaimsListResult {
  claims: Claim[];
  total: number;
  limit: number;
  offset: number;
}

/** Aggregate stats (no PHI). */
export interface ClaimsStats {
  total: number;
  totalAmount: number;
  appealReady: number;
  byStage: Record<string, number>;
  byCode: Record<string, number>;
  byPayer: Record<string, number>;
  avgConfidence: number;
}

/** An entry in the HIPAA audit log. */
export interface AuditEntry {
  id?: string;
  hospitalId: string;
  userId?: string;
  action: string;
  resource: string;
  detail?: string;
  severity?: 'INFO' | 'HIGH' | 'CRITICAL';
  phiFields?: string[];
}
