/** Frontend claim types — mirrors backend types without shared package dependency. */

/** Claim lifecycle stages. */
export type ClaimStage =
  | 'RECEIVED'
  | 'VALIDATED'
  | 'ANALYZING'
  | 'APPEAL_READY'
  | 'SUBMITTED'
  | 'WON'
  | 'LOST';

/** X12 claim adjustment reason codes used by payers. */
export type DenialCode = string;

/** Analysis result returned by the AI engine. */
export interface AnalysisResult {
  denialCategory: string;
  appealability: 'high' | 'medium' | 'low';
  clinicalValidation: { valid: boolean; note: string };
  fastTrack: boolean;
  primaryArgument: string;
  regulatoryCitations: string[];
  suggestedDocumentation: string[];
  escalationPath: string;
  estimatedResolutionDays?: number;
  analyzedAt: string;
  model: string;
}

/** Payer routing information. */
export interface ClaimRouting {
  payer: string;
  payerPortal: string;
  electronic: boolean;
  appealDeadline: string;
  deadlineDays: number;
  submissionPackage: string[];
}

/** A claim as returned from the API. */
export interface Claim {
  claimId: string;
  hospitalId: string;
  hospitalName?: string;
  stage: ClaimStage;
  submittedAt: string;
  updatedAt: string;
  payer: string;
  denialCode: string;
  denialReason: string;
  procedureCode: string;
  procedureName?: string;
  diagnosisCode: string;
  diagnosisName?: string;
  claimAmount: number;
  aiConfidence: number | null;
  appealDeadline?: string;
  providerNPI?: string;
  analysisResult?: AnalysisResult | null;
  routing?: ClaimRouting | null;
  appealLetter?: string | null;
}

/** Filters for claim list queries. */
export interface ClaimsQuery {
  hospitalId?: string;
  stage?: ClaimStage;
  limit?: number;
  offset?: number;
}

/** Aggregated stats returned by the hub endpoint. */
export interface ClaimsStats {
  total: number;
  byStage: Record<ClaimStage, number>;
  totalAmount: number;
  wonAmount: number;
  pendingAmount: number;
}
