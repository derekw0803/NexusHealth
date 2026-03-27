import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

// ─────────────────────────────────────────────────────────────────────────────
// NexusHealth Claims Engine — AI-Powered Denial Recovery
//
// Flow: ingest denial → classify code → generate appeal → route to payer
// Production path: replace payer routing stubs with real clearinghouse APIs
// (Availity, Change Healthcare, Office Ally) for electronic submission.
// ─────────────────────────────────────────────────────────────────────────────

const DENIAL_CODE_LIBRARY = {
  'CO-4':  { description: 'Service not covered under plan', category: 'coverage', appealability: 'high', avgRecoveryRate: 0.68 },
  'CO-16': { description: 'Missing or invalid billing information', category: 'administrative', appealability: 'very_high', avgRecoveryRate: 0.89 },
  'CO-50': { description: 'Not deemed medically necessary', category: 'medical_necessity', appealability: 'high', avgRecoveryRate: 0.71 },
  'CO-97': { description: 'Payment included in allowance for another service', category: 'bundling', appealability: 'medium', avgRecoveryRate: 0.52 },
  'CO-109': { description: 'Claim not covered by this payer/contractor', category: 'routing', appealability: 'high', avgRecoveryRate: 0.81 },
  'CO-119': { description: 'Benefit maximum for period has been reached', category: 'benefit_limit', appealability: 'low', avgRecoveryRate: 0.22 },
  'PR-1':  { description: 'Deductible amount', category: 'patient_responsibility', appealability: 'low', avgRecoveryRate: 0.15 },
  'PR-2':  { description: 'Coinsurance amount', category: 'patient_responsibility', appealability: 'low', avgRecoveryRate: 0.12 },
  'OA-18': { description: 'Duplicate claim', category: 'administrative', appealability: 'very_high', avgRecoveryRate: 0.94 },
  'CO-22': { description: 'Coordination of benefits', category: 'coordination', appealability: 'medium', avgRecoveryRate: 0.61 },
};

const PAYER_ROUTING = {
  'Aetna':            { portal: 'https://www.aetna.com/providers/resources/appeals.html', fax: '1-888-632-3862', deadline_days: 180 },
  'Blue Cross Blue Shield': { portal: 'https://www.bcbs.com/provider-resources/appeals', fax: '1-888-258-3213', deadline_days: 180 },
  'UnitedHealthcare': { portal: 'https://www.uhcprovider.com/appeals', fax: '1-866-842-3278', deadline_days: 180 },
  'Cigna':            { portal: 'https://www.cigna.com/providers/appeals', fax: '1-800-782-8258', deadline_days: 90 },
  'Humana':           { portal: 'https://www.humana.com/provider/appeals', fax: '1-800-457-4708', deadline_days: 60 },
  'Medicare':         { portal: 'https://www.cms.gov/appeals', fax: null, deadline_days: 120 },
  'Medicaid':         { portal: 'https://www.medicaid.gov/appeals', fax: null, deadline_days: 90 },
};

const client = new Anthropic();

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      claimId,
      denialCode,
      denialReason,
      claimAmount,
      procedureCode,
      procedureName,
      diagnosisCode,
      diagnosisName,
      patientName,
      patientDOB,
      payer,
      serviceDate,
      providerName,
      hospitalName,
      additionalContext,
    } = body;

    if (!denialCode || !payer || !claimAmount) {
      return NextResponse.json({ error: 'Missing required fields: denialCode, payer, claimAmount' }, { status: 400 });
    }

    const codeInfo = DENIAL_CODE_LIBRARY[denialCode] || {
      description: 'Unknown denial code',
      category: 'unknown',
      appealability: 'medium',
      avgRecoveryRate: 0.50,
    };

    const payerInfo = PAYER_ROUTING[payer] || {
      portal: 'Contact payer directly',
      fax: null,
      deadline_days: 180,
    };

    const systemPrompt = `You are NexusAI Claims Engine — an expert healthcare revenue cycle specialist and medical billing attorney with 20+ years of experience in claims appeals.

You write compelling, legally sound, medically grounded appeal letters that maximize reimbursement recovery for hospitals. Your letters cite specific regulatory frameworks (CMS, state insurance codes, ERISA), reference clinical guidelines (AHA, AMA, specialty societies), and present airtight arguments for medical necessity.

Format your appeal letter professionally. Be assertive, precise, and evidence-based. Do not hedge. Every sentence should serve the appeal.`;

    const userPrompt = `Generate a complete, ready-to-submit insurance appeal letter for the following denied claim:

CLAIM DETAILS:
- Claim ID: ${claimId || 'N/A'}
- Patient: ${patientName || 'Patient'} (DOB: ${patientDOB || 'on file'})
- Service Date: ${serviceDate || 'on file'}
- Provider: ${providerName || 'Attending Physician'}
- Hospital: ${hospitalName || 'Healthcare Facility'}
- Payer: ${payer}
- Claim Amount: $${parseFloat(claimAmount).toFixed(2)}

DENIAL INFORMATION:
- Denial Code: ${denialCode} — ${codeInfo.description}
- Denial Category: ${codeInfo.category.replace(/_/g, ' ')}
- Denial Reason (as stated): ${denialReason || 'See denial code'}

CLINICAL CONTEXT:
- Procedure: ${procedureCode ? procedureCode + ' — ' : ''}${procedureName || 'Medical service'}
- Diagnosis: ${diagnosisCode ? diagnosisCode + ' — ' : ''}${diagnosisName || 'Documented condition'}
${additionalContext ? '- Additional Context: ' + additionalContext : ''}

Write a complete appeal letter with:
1. Formal header (date, payer address block, RE: line)
2. Opening paragraph stating the appeal and claim details
3. Medical necessity argument with clinical evidence and guideline citations
4. Regulatory/legal basis for the appeal
5. Specific rebuttal of the denial rationale
6. Request for expedited review if appropriate
7. Closing with deadline acknowledgment
8. Signature block for physician/compliance officer co-signature

Then provide a separate JSON analysis block at the end (after "---JSON---") in this exact format:
{
  "confidence": 0.XX,
  "primaryArgument": "one sentence",
  "regulatoryCitations": ["citation1", "citation2"],
  "suggestedDocumentation": ["doc1", "doc2", "doc3"],
  "estimatedResolutionDays": 30,
  "escalationPath": "what to do if this appeal is also denied"
}`;

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 3000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const fullText = response.content[0]?.text || '';
    const splitIndex = fullText.indexOf('---JSON---');
    const appealLetter = splitIndex > -1 ? fullText.slice(0, splitIndex).trim() : fullText.trim();

    let analysis = {
      confidence: codeInfo.avgRecoveryRate,
      primaryArgument: 'Medical necessity based on documented clinical findings',
      regulatoryCitations: ['42 CFR § 405.950', 'CMS Medicare Benefit Policy Manual Chapter 1'],
      suggestedDocumentation: ['Physician notes from service date', 'Lab results supporting diagnosis', 'Clinical guideline reference'],
      estimatedResolutionDays: 45,
      escalationPath: 'File external independent medical review if internal appeal denied',
    };

    if (splitIndex > -1) {
      try {
        const jsonStr = fullText.slice(splitIndex + 10).trim();
        const parsed = JSON.parse(jsonStr);
        analysis = { ...analysis, ...parsed };
      } catch {
        // use defaults
      }
    }

    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + payerInfo.deadline_days);

    return NextResponse.json({
      success: true,
      claimId: claimId || 'CLM-' + Date.now(),
      denialCode,
      codeInfo,
      appealLetter,
      analysis,
      routing: {
        payer,
        payerPortal: payerInfo.portal,
        payerFax: payerInfo.fax,
        appealDeadline: deadlineDate.toISOString().split('T')[0],
        deadlineDaysRemaining: payerInfo.deadline_days,
        submissionMethod: payerInfo.fax ? 'portal_or_fax' : 'portal_only',
      },
      meta: {
        generatedAt: new Date().toISOString(),
        model: 'claude-haiku-4-5-20251001',
        engineVersion: 'NexusHealth Claims Engine v1',
      },
    });
  } catch (err) {
    console.error('Claims engine error:', err);
    return NextResponse.json({ error: 'Claims engine failed', detail: err.message }, { status: 500 });
  }
}

// GET — return denial code library and payer routing info
export async function GET() {
  return NextResponse.json({
    denialCodes: DENIAL_CODE_LIBRARY,
    payerRouting: Object.fromEntries(
      Object.entries(PAYER_ROUTING).map(([k, v]) => [k, { portal: v.portal, deadline_days: v.deadline_days }])
    ),
    stats: {
      codesSupported: Object.keys(DENIAL_CODE_LIBRARY).length,
      payersSupported: Object.keys(PAYER_ROUTING).length,
      avgRecoveryRate: (Object.values(DENIAL_CODE_LIBRARY).reduce((s, v) => s + v.avgRecoveryRate, 0) / Object.keys(DENIAL_CODE_LIBRARY).length).toFixed(2),
    },
  });
}
