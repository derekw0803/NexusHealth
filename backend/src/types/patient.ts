/**
 * FHIR R4 patient domain types for NexusHealth.
 * Based on HL7 FHIR R4 specification.
 */

/** FHIR R4 Patient resource. */
export interface FHIRPatient {
  resourceType: 'Patient';
  id: string;
  meta?: {
    source?: string;
    lastUpdated?: string;
  };
  identifier?: Array<{ system: string; value: string }>;
  name?: Array<{ use: string; family: string; given: string[] }>;
  gender?: string;
  birthDate?: string;
  address?: Array<{
    line: string[];
    city: string;
    state: string;
    postalCode: string;
  }>;
  telecom?: Array<{ system: string; value: string; use?: string }>;
  generalPractitioner?: Array<{ reference: string; display: string }>;
  managingOrganization?: { reference: string; display: string };
}

/** FHIR R4 Condition resource. */
export interface FHIRCondition {
  resourceType: 'Condition';
  id: string;
  subject: { reference: string };
  code: {
    coding: Array<{ system: string; code: string; display: string }>;
    text?: string;
  };
  clinicalStatus: { coding: Array<{ code: string }> };
  verificationStatus?: { coding: Array<{ code: string }> };
  onsetDateTime?: string;
  recordedDate?: string;
  recorder?: { display: string };
}

/** FHIR R4 Observation resource. */
export interface FHIRObservation {
  resourceType: 'Observation';
  id: string;
  subject: { reference: string };
  status: string;
  category?: Array<{
    coding: Array<{ system: string; code: string }>;
  }>;
  code: {
    coding: Array<{ system: string; code: string; display: string }>;
    text?: string;
  };
  effectiveDateTime?: string;
  valueQuantity?: { value: number; unit: string; system?: string };
  referenceRange?: Array<{ text?: string; low?: { value: number }; high?: { value: number; unit?: string } }>;
  interpretation?: Array<{ coding: Array<{ code: string; display: string }> }>;
  component?: Array<{
    code: { coding: Array<{ system: string; code: string; display: string }> };
    valueQuantity?: { value: number; unit: string; system?: string };
    interpretationCode?: string;
  }>;
}

/** FHIR R4 MedicationRequest resource. */
export interface FHIRMedicationRequest {
  resourceType: 'MedicationRequest';
  id: string;
  subject: { reference: string };
  status: string;
  intent: string;
  medicationCodeableConcept: {
    coding: Array<{ system: string; code: string; display: string }>;
    text?: string;
  };
  dosageInstruction?: Array<{
    text: string;
    timing?: {
      repeat?: { frequency: number; period: number; periodUnit: string };
    };
  }>;
  dispenseRequest?: { numberOfRepeatsAllowed?: number; quantity?: { value: number; unit: string } };
  requester?: { display: string };
  authoredOn?: string;
}

/** FHIR R4 ExplanationOfBenefit resource (denied claim). */
export interface FHIRExplanationOfBenefit {
  resourceType: 'ExplanationOfBenefit';
  id: string;
  status: string;
  type: { coding: Array<{ system: string; code: string }> };
  patient: { reference: string; display: string };
  created: string;
  insurer: { display: string };
  outcome: string;
  item: Array<{
    sequence: number;
    productOrService: { coding: Array<{ system: string; code: string; display: string }> };
    servicedDate?: string;
    adjudication?: Array<{
      category: { coding: Array<{ code: string }> };
      reason?: { coding: Array<{ system: string; code: string; display: string }> };
      amount?: { value: number; currency: string };
    }>;
  }>;
  total?: Array<{
    category: { coding: Array<{ code: string }> };
    amount: { value: number; currency: string };
  }>;
  denialCode?: string;
  denialReason?: string;
  appealDeadline?: string;
  aiAppealReady?: boolean;
  aiConfidence?: number;
}

/** EHR integration status record. */
export interface EHRIntegration {
  id: string;
  name: string;
  ehr: string;
  status: 'connected' | 'syncing' | 'pending_baa' | 'disconnected';
  lastSync: string | null;
  fhirVersion: string;
  patientsLinked: number;
  claimsMonitored: number;
  apiEndpoint: string;
}

/** FHIR Bundle response. */
export interface FHIRBundle<T> {
  resourceType: 'Bundle';
  type: string;
  total: number;
  entry: Array<{ resource: T; fullUrl?: string }>;
  meta?: {
    source: string;
    fhirVersion: string;
    timestamp?: string;
  };
}
