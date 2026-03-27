// ─────────────────────────────────────────────────────────────────────────────
// POST /api/seed — Insert demo claims into Supabase
//
// Run once after setting up Supabase. Safe to re-run (upsert).
// Only works if SEED_SECRET env var matches the request header.
//
// Usage:
//   curl -X POST https://nexushealth.io/api/seed \
//     -H "x-seed-secret: YOUR_SEED_SECRET"
// ─────────────────────────────────────────────────────────────────────────────

import { NextResponse } from 'next/server';
import { storeClaim, auditLog, encryptPHI, anonymizePatient } from '@/lib/claimsStore';
import { getDb } from '@/lib/supabase';

export async function POST(request) {
  // Protect with a secret so this can't be called by anyone
  const secret = request.headers.get('x-seed-secret');
  if (!process.env.SEED_SECRET || secret !== process.env.SEED_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = getDb();

  // Check if already seeded
  const { count } = await db.from('claims').select('*', { count: 'exact', head: true });
  if (count > 0) {
    return NextResponse.json({ message: 'Already seeded — ' + count + ' claims exist. Pass ?force=true to re-seed.' });
  }

  const demos = [
    {
      claimId:        'CLM-1741651200-FTMC-A8X2',
      hospitalId:     'FISHER-TITUS',
      hospitalName:   'Fisher-Titus Medical Center',
      stage:          'APPEAL_READY',
      submittedAt:    '2026-03-10T09:14:00Z',
      updatedAt:      '2026-03-10T09:16:22Z',
      payer:          'Aetna',
      denialCode:     'CO-4',
      denialReason:   'Service not covered: ECG performed without documented cardiac risk factors.',
      procedureCode:  '93000',
      procedureName:  'Electrocardiogram, routine ECG',
      diagnosisCode:  'I10',
      diagnosisName:  'Essential hypertension',
      claimAmount:    847.50,
      aiConfidence:   0.87,
      appealDeadline: '2026-09-10',
      providerNPI:    '1234567890',
      patientName:    encryptPHI('James Morrison', 'patientName'),
      patientDOB:     encryptPHI('1972-04-15', 'patientDOB'),
      patientMRN:     encryptPHI('MRN-882-4421', 'patientMRN'),
      memberId:       encryptPHI('AET-8821-4421-X', 'memberId'),
      serviceDate:    encryptPHI('2026-01-10', 'serviceDate'),
      patientAddress: encryptPHI('1847 Oak Street, Columbus OH 43215', 'patientAddress'),
      patientToken:   anonymizePatient('MRN-882-4421', 'FISHER-TITUS'),
      analysisResult: {
        denialCategory:     'coverage',
        appealability:      'high',
        clinicalValidation: { valid: true, note: 'Diagnosis code supports procedure — I10 (Essential Hypertension) is a recognized cardiac risk factor per AHA/ACC 2023 guidelines' },
        fastTrack:          false,
        primaryArgument:    'Essential Hypertension (ICD-10 I10) is a documented cardiac risk factor per AHA/ACC 2023 guidelines, satisfying the CO-4 coverage requirement for ECG (CPT 93000)',
        regulatoryCitations: ['42 CFR § 410.32', 'AHA/ACC Hypertension Guidelines 2023', 'CMS LCD L35030', 'ERISA § 502(a)(1)(B)'],
        suggestedDocumentation: ['Physician progress notes documenting Essential Hypertension (I10)', 'ECG results with physician interpretation', 'Cardiology referral note if applicable', 'AHA/ACC 2023 guideline excerpt', 'CMS-1500 original claim form'],
        escalationPath:     'File external Independent Medical Review (IMR) with Ohio Department of Insurance at (800) 686-1526 if internal appeal denied.',
        estimatedResolutionDays: 30,
        analyzedAt:         '2026-03-10T09:16:22Z',
        model:              'claude-haiku-4-5-20251001',
      },
      routing: {
        payer:             'Aetna',
        payerPortal:       'https://www.aetna.com/providers/appeals',
        electronic:        true,
        appealDeadline:    '2026-09-10',
        deadlineDays:      180,
        submissionPackage: ['Appeal Letter (generated)', 'CMS-1500 original claim form', 'Physician progress notes documenting Essential Hypertension (I10)', 'ECG results with physician interpretation', 'AHA/ACC 2023 guideline excerpt', 'CMS LCD L35030 coverage criteria'],
      },
      appealLetter: `March 10, 2026

Aetna Appeals Department
P.O. Box 14079
Lexington, KY 40512-4079

RE: Appeal of Denied Claim
    Claim ID:         CLM-1741651200-FTMC-A8X2
    Procedure Code:   93000 — Electrocardiogram, Routine ECG
    Diagnosis Code:   I10 — Essential Hypertension
    Denial Code:      CO-4
    Claim Amount:     $847.50

Dear Aetna Appeals Department,

Fisher-Titus Medical Center appeals the denial of CPT 93000 for a patient with documented Essential Hypertension (ICD-10: I10). The CO-4 denial (service not covered: no cardiac risk factors) is factually and clinically incorrect.

Essential Hypertension IS a major cardiovascular risk factor per the AHA/ACC 2023 Hypertension Guidelines, which mandate baseline ECG evaluation for target organ damage assessment. CMS LCD L35030 explicitly covers ECG for patients with documented cardiovascular risk including hypertension.

Per 42 CFR § 410.32, diagnostic tests are covered when ordered by a treating physician attesting to medical necessity. The ordering physician (NPI: 1234567890) provided this attestation for cardiovascular risk assessment in a hypertensive patient.

We respectfully request reversal of this denial and payment of $847.50. Please respond within 30 days per 29 CFR § 2560.503-1(f)(2)(iii).

Sincerely,
Revenue Cycle Management
Fisher-Titus Medical Center
267 Lucas Road, Norwalk, OH 44857`,
    },
    {
      claimId:        'CLM-1741564800-FTMC-B9Y3',
      hospitalId:     'FISHER-TITUS',
      hospitalName:   'Fisher-Titus Medical Center',
      stage:          'VALIDATED',
      submittedAt:    '2026-03-11T14:30:00Z',
      updatedAt:      '2026-03-11T14:31:05Z',
      payer:          'Blue Cross Blue Shield',
      denialCode:     'CO-16',
      denialReason:   'Missing NPI for rendering provider on claim form.',
      procedureCode:  '99214',
      procedureName:  'Office visit, established patient, moderate complexity',
      diagnosisCode:  'E11.9',
      diagnosisName:  'Type 2 diabetes mellitus without complications',
      claimAmount:    312.00,
      aiConfidence:   null,
      appealDeadline: '2026-09-11',
      providerNPI:    '9876543210',
      patientName:    encryptPHI('Priya Patel', 'patientName'),
      patientDOB:     encryptPHI('1988-11-02', 'patientDOB'),
      patientMRN:     encryptPHI('MRN-447-8819', 'patientMRN'),
      memberId:       encryptPHI('BCBS-0044-7881-9', 'memberId'),
      serviceDate:    encryptPHI('2026-01-22', 'serviceDate'),
      patientAddress: encryptPHI('520 Harbor Blvd, Norwalk CA 90650', 'patientAddress'),
      patientToken:   anonymizePatient('MRN-447-8819', 'FISHER-TITUS'),
      analysisResult: null,
      routing:        null,
      appealLetter:   null,
    },
    {
      claimId:        'CLM-1741478400-FTMC-C3Z7',
      hospitalId:     'FISHER-TITUS',
      hospitalName:   'Fisher-Titus Medical Center',
      stage:          'VALIDATED',
      submittedAt:    '2026-03-12T08:05:00Z',
      updatedAt:      '2026-03-12T08:05:44Z',
      payer:          'UnitedHealthcare',
      denialCode:     'CO-50',
      denialReason:   'HbA1c test frequency exceeds plan maximum without documented medical necessity.',
      procedureCode:  '83036',
      procedureName:  'Glycosylated hemoglobin test A1c',
      diagnosisCode:  'E11.9',
      diagnosisName:  'Type 2 diabetes mellitus',
      claimAmount:    128.00,
      aiConfidence:   null,
      appealDeadline: '2026-09-12',
      providerNPI:    '1234567890',
      patientName:    encryptPHI('James Morrison', 'patientName'),
      patientDOB:     encryptPHI('1972-04-15', 'patientDOB'),
      patientMRN:     encryptPHI('MRN-882-4421', 'patientMRN'),
      memberId:       encryptPHI('UHC-8821-99-X4', 'memberId'),
      serviceDate:    encryptPHI('2026-02-14', 'serviceDate'),
      patientAddress: encryptPHI('1847 Oak Street, Columbus OH 43215', 'patientAddress'),
      patientToken:   anonymizePatient('MRN-882-4421', 'FISHER-TITUS'),
      analysisResult: null,
      routing:        null,
      appealLetter:   null,
    },
    {
      claimId:        'CLM-1741392000-LUMC-D4W1',
      hospitalId:     'LUMINIS',
      hospitalName:   'Luminis Health Anne Arundel',
      stage:          'RECEIVED',
      submittedAt:    '2026-03-12T10:22:00Z',
      updatedAt:      '2026-03-12T10:22:01Z',
      payer:          'Cigna',
      denialCode:     'CO-97',
      denialReason:   'Payment included in allowance for another service performed same day.',
      procedureCode:  '71046',
      procedureName:  'Radiologic exam chest, 2 views',
      diagnosisCode:  'J18.9',
      diagnosisName:  'Pneumonia, unspecified organism',
      claimAmount:    425.00,
      aiConfidence:   null,
      appealDeadline: '2026-09-12',
      providerNPI:    '5556667770',
      patientName:    encryptPHI('Robert Nguyen', 'patientName'),
      patientDOB:     encryptPHI('1965-07-28', 'patientDOB'),
      patientMRN:     encryptPHI('MRN-993-1147', 'patientMRN'),
      memberId:       encryptPHI('CIGNA-9931-147-B', 'memberId'),
      serviceDate:    encryptPHI('2026-03-08', 'serviceDate'),
      patientAddress: encryptPHI('318 Bay Ridge Ave, Annapolis MD 21403', 'patientAddress'),
      patientToken:   anonymizePatient('MRN-993-1147', 'LUMINIS'),
      analysisResult: null,
      routing:        null,
      appealLetter:   null,
    },
  ];

  const errors = [];
  for (const claim of demos) {
    try {
      await storeClaim(claim);
    } catch (err) {
      errors.push({ claimId: claim.claimId, error: err.message });
    }
  }

  await auditLog({
    hospitalId: 'system',
    userId:     'seed-script',
    action:     'SEED_DEMO_DATA',
    resource:   'claims',
    detail:     `Seeded ${demos.length - errors.length} demo claims. Errors: ${errors.length}`,
  });

  return NextResponse.json({
    success: errors.length === 0,
    seeded:  demos.length - errors.length,
    errors:  errors.length > 0 ? errors : undefined,
    claims:  demos.map(d => ({ claimId: d.claimId, hospitalId: d.hospitalId, stage: d.stage })),
  }, { status: 201 });
}
