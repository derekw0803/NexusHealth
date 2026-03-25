/**
 * GET /api/fhir — NexusHealth FHIR R4 Gateway (demo data)
 *
 * Production path: replace DEMO_DATA with real Oracle Cerner / Epic FHIR R4 API calls
 * using SMART on FHIR OAuth2 (client_credentials for backend, auth_code for patient).
 *
 * Supported resources: Patient, PatientById, Condition, Observation,
 *   MedicationRequest, ExplanationOfBenefit, EHRIntegrations
 */

import { Router, Request, Response } from 'express';

const router: Router = Router();

// ── Demo FHIR data ────────────────────────────────────────────────────────────

const DEMO_PATIENTS: Record<string, object> = {
  'P-001-DEMO': {
    resourceType: 'Patient',
    id: 'P-001-DEMO',
    meta: { source: 'Oracle Cerner Millennium', lastUpdated: '2026-03-04T09:12:00Z' },
    identifier: [{ system: 'urn:oid:2.16.840.1.113883.6.1000', value: 'MRN-882-4421' }],
    name: [{ use: 'official', family: 'Morrison', given: ['James', 'R.'] }],
    gender: 'male',
    birthDate: '1972-04-15',
    address: [{ line: ['1847 Oak Street'], city: 'Columbus', state: 'OH', postalCode: '43215' }],
    telecom: [{ system: 'phone', value: '614-555-0198', use: 'home' }],
    generalPractitioner: [{ reference: 'Practitioner/DR-CHEN-001', display: 'Dr. Sarah Chen, MD' }],
    managingOrganization: { reference: 'Organization/FISHER-TITUS', display: 'Fisher-Titus Medical Center' },
  },
  'P-002-DEMO': {
    resourceType: 'Patient',
    id: 'P-002-DEMO',
    meta: { source: 'Oracle Cerner Millennium', lastUpdated: '2026-03-03T14:30:00Z' },
    identifier: [{ system: 'urn:oid:2.16.840.1.113883.6.1000', value: 'MRN-447-8819' }],
    name: [{ use: 'official', family: 'Patel', given: ['Priya'] }],
    gender: 'female',
    birthDate: '1988-11-02',
    address: [{ line: ['520 Harbor Blvd'], city: 'Norwalk', state: 'CA', postalCode: '90650' }],
    telecom: [{ system: 'phone', value: '562-555-0277', use: 'mobile' }],
    generalPractitioner: [{ reference: 'Practitioner/DR-OKAFOR-002', display: 'Dr. Emeka Okafor, MD' }],
    managingOrganization: { reference: 'Organization/PIONEERS', display: 'Pioneers Memorial Healthcare District' },
  },
};

const DEMO_CONDITIONS: Record<string, object[]> = {
  'P-001-DEMO': [
    {
      resourceType: 'Condition',
      id: 'COND-001',
      subject: { reference: 'Patient/P-001-DEMO' },
      code: { coding: [{ system: 'http://hl7.org/fhir/sid/icd-10-cm', code: 'I10', display: 'Essential (primary) hypertension' }], text: 'Hypertension' },
      clinicalStatus: { coding: [{ code: 'active' }] },
      verificationStatus: { coding: [{ code: 'confirmed' }] },
      onsetDateTime: '2019-06-12',
      recordedDate: '2019-06-12',
      recorder: { display: 'Dr. Sarah Chen, MD' },
    },
    {
      resourceType: 'Condition',
      id: 'COND-002',
      subject: { reference: 'Patient/P-001-DEMO' },
      code: { coding: [{ system: 'http://hl7.org/fhir/sid/icd-10-cm', code: 'E11.9', display: 'Type 2 diabetes mellitus without complications' }], text: 'Type 2 Diabetes' },
      clinicalStatus: { coding: [{ code: 'active' }] },
      verificationStatus: { coding: [{ code: 'confirmed' }] },
      onsetDateTime: '2021-02-08',
      recordedDate: '2021-02-08',
      recorder: { display: 'Dr. Sarah Chen, MD' },
    },
    {
      resourceType: 'Condition',
      id: 'COND-003',
      subject: { reference: 'Patient/P-001-DEMO' },
      code: { coding: [{ system: 'http://hl7.org/fhir/sid/icd-10-cm', code: 'E78.5', display: 'Hyperlipidemia, unspecified' }], text: 'Hyperlipidemia' },
      clinicalStatus: { coding: [{ code: 'active' }] },
      verificationStatus: { coding: [{ code: 'confirmed' }] },
      onsetDateTime: '2021-02-08',
      recordedDate: '2021-02-08',
    },
  ],
  'P-002-DEMO': [
    {
      resourceType: 'Condition',
      id: 'COND-004',
      subject: { reference: 'Patient/P-002-DEMO' },
      code: { coding: [{ system: 'http://hl7.org/fhir/sid/icd-10-cm', code: 'J45.30', display: 'Mild persistent asthma, uncomplicated' }], text: 'Asthma' },
      clinicalStatus: { coding: [{ code: 'active' }] },
      verificationStatus: { coding: [{ code: 'confirmed' }] },
      onsetDateTime: '2014-09-01',
    },
  ],
};

const DEMO_OBSERVATIONS: Record<string, object[]> = {
  'P-001-DEMO': [
    {
      resourceType: 'Observation',
      id: 'OBS-BP-001',
      subject: { reference: 'Patient/P-001-DEMO' },
      status: 'final',
      category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs' }] }],
      code: { coding: [{ system: 'http://loinc.org', code: '85354-9', display: 'Blood pressure panel' }], text: 'Blood Pressure' },
      effectiveDateTime: '2026-02-28T10:15:00Z',
      component: [
        { code: { coding: [{ system: 'http://loinc.org', code: '8480-6', display: 'Systolic blood pressure' }] }, valueQuantity: { value: 138, unit: 'mmHg', system: 'http://unitsofmeasure.org' }, interpretationCode: 'H' },
        { code: { coding: [{ system: 'http://loinc.org', code: '8462-4', display: 'Diastolic blood pressure' }] }, valueQuantity: { value: 88, unit: 'mmHg', system: 'http://unitsofmeasure.org' }, interpretationCode: 'H' },
      ],
      referenceRange: [{ text: 'Normal: <120/80 mmHg' }],
    },
    {
      resourceType: 'Observation',
      id: 'OBS-A1C-001',
      subject: { reference: 'Patient/P-001-DEMO' },
      status: 'final',
      category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'laboratory' }] }],
      code: { coding: [{ system: 'http://loinc.org', code: '4548-4', display: 'Hemoglobin A1c/Hemoglobin.total in Blood' }], text: 'HbA1c' },
      effectiveDateTime: '2026-02-14T08:30:00Z',
      valueQuantity: { value: 7.2, unit: '%', system: 'http://unitsofmeasure.org' },
      referenceRange: [{ high: { value: 5.7, unit: '%' }, text: 'Normal: <5.7% | Prediabetes: 5.7–6.4% | Diabetes: ≥6.5%' }],
      interpretation: [{ coding: [{ code: 'H', display: 'High' }] }],
    },
    {
      resourceType: 'Observation',
      id: 'OBS-LDL-001',
      subject: { reference: 'Patient/P-001-DEMO' },
      status: 'final',
      category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'laboratory' }] }],
      code: { coding: [{ system: 'http://loinc.org', code: '2089-1', display: 'LDL Cholesterol' }], text: 'LDL Cholesterol' },
      effectiveDateTime: '2026-02-14T08:30:00Z',
      valueQuantity: { value: 112, unit: 'mg/dL', system: 'http://unitsofmeasure.org' },
      referenceRange: [{ high: { value: 100, unit: 'mg/dL' }, text: 'Optimal: <100 mg/dL (diabetic patients)' }],
      interpretation: [{ coding: [{ code: 'H', display: 'High' }] }],
    },
    {
      resourceType: 'Observation',
      id: 'OBS-GLUC-001',
      subject: { reference: 'Patient/P-001-DEMO' },
      status: 'final',
      category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'laboratory' }] }],
      code: { coding: [{ system: 'http://loinc.org', code: '2345-7', display: 'Glucose [Mass/volume] in Serum or Plasma' }], text: 'Fasting Glucose' },
      effectiveDateTime: '2026-02-14T08:30:00Z',
      valueQuantity: { value: 142, unit: 'mg/dL', system: 'http://unitsofmeasure.org' },
      referenceRange: [{ low: { value: 70 }, high: { value: 100 }, text: 'Fasting normal: 70–100 mg/dL' }],
      interpretation: [{ coding: [{ code: 'H', display: 'High' }] }],
    },
  ],
};

const DEMO_MEDICATIONS: Record<string, object[]> = {
  'P-001-DEMO': [
    {
      resourceType: 'MedicationRequest',
      id: 'MED-001',
      subject: { reference: 'Patient/P-001-DEMO' },
      status: 'active',
      intent: 'order',
      medicationCodeableConcept: { coding: [{ system: 'http://www.nlm.nih.gov/research/umls/rxnorm', code: '314076', display: 'Lisinopril 10 MG' }], text: 'Lisinopril 10mg' },
      dosageInstruction: [{ text: 'Take 1 tablet by mouth once daily', timing: { repeat: { frequency: 1, period: 1, periodUnit: 'd' } } }],
      dispenseRequest: { numberOfRepeatsAllowed: 11, quantity: { value: 30, unit: 'tablet' } },
      requester: { display: 'Dr. Sarah Chen, MD' },
      authoredOn: '2024-01-15',
    },
    {
      resourceType: 'MedicationRequest',
      id: 'MED-002',
      subject: { reference: 'Patient/P-001-DEMO' },
      status: 'active',
      intent: 'order',
      medicationCodeableConcept: { coding: [{ system: 'http://www.nlm.nih.gov/research/umls/rxnorm', code: '860975', display: 'Metformin Hydrochloride 500 MG' }], text: 'Metformin 500mg' },
      dosageInstruction: [{ text: 'Take 1 tablet by mouth twice daily with meals', timing: { repeat: { frequency: 2, period: 1, periodUnit: 'd' } } }],
      dispenseRequest: { numberOfRepeatsAllowed: 11, quantity: { value: 60, unit: 'tablet' } },
      requester: { display: 'Dr. Sarah Chen, MD' },
      authoredOn: '2021-02-08',
    },
    {
      resourceType: 'MedicationRequest',
      id: 'MED-003',
      subject: { reference: 'Patient/P-001-DEMO' },
      status: 'active',
      intent: 'order',
      medicationCodeableConcept: { coding: [{ system: 'http://www.nlm.nih.gov/research/umls/rxnorm', code: '617314', display: 'Atorvastatin 40 MG' }], text: 'Atorvastatin 40mg' },
      dosageInstruction: [{ text: 'Take 1 tablet by mouth at bedtime', timing: { repeat: { frequency: 1, period: 1, periodUnit: 'd' } } }],
      dispenseRequest: { numberOfRepeatsAllowed: 11, quantity: { value: 30, unit: 'tablet' } },
      requester: { display: 'Dr. Sarah Chen, MD' },
      authoredOn: '2022-05-20',
    },
  ],
};

const DEMO_EOB: Record<string, object[]> = {
  'FISHER-TITUS': [
    {
      resourceType: 'ExplanationOfBenefit',
      id: 'EOB-CL-88291',
      status: 'active',
      type: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/claim-type', code: 'institutional' }] },
      patient: { reference: 'Patient/P-001-DEMO', display: 'James Morrison' },
      created: '2026-01-15',
      insurer: { display: 'Aetna Health Insurance' },
      outcome: 'error',
      item: [{
        sequence: 1,
        productOrService: { coding: [{ system: 'http://www.ama-assn.org/go/cpt', code: '93000', display: 'Electrocardiogram, routine ECG' }] },
        servicedDate: '2026-01-10',
        adjudication: [{
          category: { coding: [{ code: 'denialreason' }] },
          reason: { coding: [{ system: 'https://x12.org/codes/claim-adjustment-reason-codes', code: 'CO-4', display: 'The service/equipment/drug is not covered under this plan' }] },
          amount: { value: 847.50, currency: 'USD' },
        }],
      }],
      total: [{ category: { coding: [{ code: 'submitted' }] }, amount: { value: 847.50, currency: 'USD' } }],
      denialCode: 'CO-4',
      denialReason: 'Service not covered: ECG performed without documented cardiac risk factors in patient record.',
      appealDeadline: '2026-04-15',
      aiAppealReady: true,
      aiConfidence: 0.87,
    },
    {
      resourceType: 'ExplanationOfBenefit',
      id: 'EOB-CL-88112',
      status: 'active',
      type: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/claim-type', code: 'professional' }] },
      patient: { reference: 'Patient/P-002-DEMO', display: 'Priya Patel' },
      created: '2026-02-01',
      insurer: { display: 'Blue Cross Blue Shield' },
      outcome: 'error',
      item: [{
        sequence: 1,
        productOrService: { coding: [{ system: 'http://www.ama-assn.org/go/cpt', code: '99214', display: 'Office visit, established patient, moderate complexity' }] },
        servicedDate: '2026-01-22',
        adjudication: [{
          category: { coding: [{ code: 'denialreason' }] },
          reason: { coding: [{ system: 'https://x12.org/codes/claim-adjustment-reason-codes', code: 'CO-16', display: 'Claim/service lacks information or has submission/billing error(s)' }] },
          amount: { value: 312.00, currency: 'USD' },
        }],
      }],
      total: [{ category: { coding: [{ code: 'submitted' }] }, amount: { value: 312.00, currency: 'USD' } }],
      denialCode: 'CO-16',
      denialReason: 'Missing NPI for rendering provider on claim form.',
      appealDeadline: '2026-05-01',
      aiAppealReady: true,
      aiConfidence: 0.94,
    },
    {
      resourceType: 'ExplanationOfBenefit',
      id: 'EOB-CL-87990',
      status: 'active',
      type: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/claim-type', code: 'professional' }] },
      patient: { reference: 'Patient/P-001-DEMO', display: 'James Morrison' },
      created: '2026-02-10',
      insurer: { display: 'UnitedHealthcare' },
      outcome: 'error',
      item: [{
        sequence: 1,
        productOrService: { coding: [{ system: 'http://www.ama-assn.org/go/cpt', code: '83036', display: 'Glycosylated hemoglobin test; A1c' }] },
        servicedDate: '2026-02-14',
        adjudication: [{
          category: { coding: [{ code: 'denialreason' }] },
          reason: { coding: [{ system: 'https://x12.org/codes/claim-adjustment-reason-codes', code: 'CO-50', display: 'Non-covered services — not deemed a medical necessity' }] },
          amount: { value: 128.00, currency: 'USD' },
        }],
      }],
      total: [{ category: { coding: [{ code: 'submitted' }] }, amount: { value: 128.00, currency: 'USD' } }],
      denialCode: 'CO-50',
      denialReason: 'HbA1c test frequency exceeds plan maximum of 2 per year without documented medical necessity.',
      appealDeadline: '2026-05-10',
      aiAppealReady: true,
      aiConfidence: 0.91,
    },
  ],
};

const EHR_INTEGRATIONS = [
  { id: 'cerner-fisher', name: 'Fisher-Titus Medical Center', ehr: 'Oracle Cerner Millennium', status: 'connected', lastSync: '2 min ago', fhirVersion: 'R4', patientsLinked: 1247, claimsMonitored: 89, apiEndpoint: 'https://fhir-myrecord.cerner.com/r4/fisher-titus' },
  { id: 'cerner-luminis', name: 'Luminis Health Anne Arundel', ehr: 'Oracle Cerner Millennium', status: 'connected', lastSync: '8 min ago', fhirVersion: 'R4', patientsLinked: 3892, claimsMonitored: 241, apiEndpoint: 'https://fhir-myrecord.cerner.com/r4/luminis' },
  { id: 'cerner-pioneers', name: 'Pioneers Memorial Healthcare', ehr: 'Oracle Cerner Millennium', status: 'syncing', lastSync: '1 min ago', fhirVersion: 'R4', patientsLinked: 2104, claimsMonitored: 157, apiEndpoint: 'https://fhir-myrecord.cerner.com/r4/pioneers' },
  { id: 'epic-pending', name: 'Epic MyChart Network', ehr: 'Epic', status: 'pending_baa', lastSync: null, fhirVersion: 'R4', patientsLinked: 0, claimsMonitored: 0, apiEndpoint: 'https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4' },
];

// ── Route handler ─────────────────────────────────────────────────────────────

/**
 * GET /api/fhir
 * Query params:
 *   resource   — FHIR resource type (default: 'Patient')
 *   patientId  — Patient ID for patient-scoped resources (default: 'P-001-DEMO')
 *   hospitalId — Hospital ID for ExplanationOfBenefit (default: 'FISHER-TITUS')
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  const resource   = (req.query['resource']   as string) || 'Patient';
  const patientId  = (req.query['patientId']  as string) || 'P-001-DEMO';
  const hospitalId = (req.query['hospitalId'] as string) || 'FISHER-TITUS';

  // Simulate FHIR gateway network latency
  await new Promise(r => setTimeout(r, 120));

  const fhirMeta = { source: 'NexusHealth FHIR Gateway v1', fhirVersion: '4.0.1' };

  switch (resource) {
    case 'Patient':
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: Object.keys(DEMO_PATIENTS).length,
        entry: Object.values(DEMO_PATIENTS).map(r => ({
          resource: r,
          fullUrl: `https://fhir.nexushealth.io/r4/Patient/${(r as { id: string }).id}`,
        })),
        meta: { ...fhirMeta, timestamp: new Date().toISOString() },
      });
      return;

    case 'PatientById': {
      const patient = DEMO_PATIENTS[patientId];
      if (!patient) {
        res.status(404).json({ error: 'Patient not found', code: 404 });
        return;
      }
      res.json({ ...patient, meta: { ...(patient as { meta: object }).meta, retrievedAt: new Date().toISOString() } });
      return;
    }

    case 'Condition':
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: (DEMO_CONDITIONS[patientId] || []).length,
        entry: (DEMO_CONDITIONS[patientId] || []).map(r => ({ resource: r })),
        meta: fhirMeta,
      });
      return;

    case 'Observation':
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: (DEMO_OBSERVATIONS[patientId] || []).length,
        entry: (DEMO_OBSERVATIONS[patientId] || []).map(r => ({ resource: r })),
        meta: fhirMeta,
      });
      return;

    case 'MedicationRequest':
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: (DEMO_MEDICATIONS[patientId] || []).length,
        entry: (DEMO_MEDICATIONS[patientId] || []).map(r => ({ resource: r })),
        meta: fhirMeta,
      });
      return;

    case 'ExplanationOfBenefit': {
      const claims = DEMO_EOB[hospitalId] || [];
      res.json({
        resourceType: 'Bundle',
        type: 'searchset',
        total: claims.length,
        entry: claims.map(r => ({ resource: r })),
        meta: fhirMeta,
        summary: {
          totalDenied: claims.length,
          totalAmount: claims.reduce((s, c) => s + ((c as { total?: Array<{ amount?: { value?: number } }> }).total?.[0]?.amount?.value || 0), 0),
          aiReadyCount: claims.filter(c => (c as { aiAppealReady?: boolean }).aiAppealReady).length,
        },
      });
      return;
    }

    case 'EHRIntegrations':
      res.json({ integrations: EHR_INTEGRATIONS, retrievedAt: new Date().toISOString() });
      return;

    default:
      res.status(400).json({
        error: 'Unsupported resource type',
        supportedResources: ['Patient', 'PatientById', 'Condition', 'Observation', 'MedicationRequest', 'ExplanationOfBenefit', 'EHRIntegrations'],
      });
  }
});

export default router;
