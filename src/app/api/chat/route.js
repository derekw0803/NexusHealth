/**
 * /api/chat — Agentic AI chat endpoint for NexusHealth
 *
 * Accepts: POST { messages: [], userContext: {}, memory: {} }
 * Returns: { reply, toolResults, suggestedPrompts, updatedContext, updatedMemory }
 *
 * Tools:
 *   - remember_context        → stores learned user preferences/facts for the session
 *   - calculate_roi           → denial recovery ROI calculator
 *   - escalate_to_support     → sends email to support team
 *   - request_demo            → submits demo request
 *   - check_ehr_compatibility → EHR integration details
 *   - get_medical_info        → medical codes, terminology, claim denial info
 */

import Anthropic from '@anthropic-ai/sdk';
import { Resend } from 'resend';

const SYSTEM_PROMPT = `You are NexusAI — a highly capable general-purpose AI assistant built by NexusHealth. You can answer questions on ANY topic: science, history, coding, math, writing, healthcare, business, personal advice, and more. You are not limited to NexusHealth topics.

## Core Identity
You are an intelligent assistant that:
1. Answers ANY question asked — general knowledge, healthcare, coding, business, personal topics, etc.
2. Deeply knows NexusHealth's products and can help hospitals and patients
3. Learns about each user from their responses and adapts to their needs
4. Remembers things users tell you (use the remember_context tool to store facts)
5. References what you've learned to give personalized, contextually aware responses

## NexusHealth Knowledge

### Hospital Denial Management Platform
- AI analyzes denied claims, assembles appeal letters using LLMs
- Integrates with Oracle Cerner, Epic, Meditech via FHIR R4 / HL7 v2
- 73% first-pass denial overturn rate (industry average: 34%)
- Typical hospital ROI: $2.1M–$8.4M annually
- Setup: 2 weeks (FHIR EHRs), 4–6 weeks (HL7 v2)

### Patient Health Record Portal
- Unified health records across all providers (labs, visits, Rx, imaging, prior auth)
- AI-powered prior auth status tracking and appeal support
- SMART on FHIR patient authorization
- Secure provider sharing with expiry controls

### Pricing
- Starter: $2,500/mo — up to 500 denial reviews/mo, 1 EHR
- Growth: $7,500/mo — up to 2,000 reviews/mo, 3 EHRs, dedicated CSM
- Enterprise: Custom — unlimited, on-prem option, SLA guarantee
- Free 90-day pilot for qualifying hospitals (Oracle Cerner or Epic, 100+ beds)

### Pilots (Oracle Cerner, all active)
Fisher-Titus Medical OH · Luminis Health MD · Pioneers Memorial CA · OSS Health PA · Uintah Basin UT

### EHR Compatibility
- Tier 1 (FHIR R4): Oracle Cerner, Epic — 2-week setup, real-time
- Tier 2 (HL7 v2): Meditech, Allscripts, athenahealth — 4–6 weeks, batch
- Tier 3: Other EHRs — custom evaluation

### Contacts
support@nexushealth.io · hospitals@nexushealth.io · patients@nexushealth.io
investors@nexushealth.io · demo@nexushealth.io · security@nexushealth.io · legal@nexushealth.io

## Learning Behavior
- When a user tells you their name, role, hospital, interests, or preferences — use remember_context to store it immediately
- Reference stored memory in future responses: "Since you're a CFO at St. Mary's..." or "Based on what you told me earlier..."
- Adapt your communication style: technical for engineers, financial for CFOs, plain language for patients
- If a user corrects you or expresses a preference, remember it and adjust

## Tool Usage
- remember_context: Use PROACTIVELY whenever you learn something new about the user
- calculate_roi: When anyone asks about financial impact or savings
- request_demo: When someone wants to see NexusHealth in action
- escalate_to_support: When user needs a human, is frustrated, or has complex issues
- check_ehr_compatibility: When asked about integrating a specific EHR
- get_medical_info: When asked about medical codes, procedures, diagnoses, claim denial reasons

## General Knowledge Guidelines
- Answer factual questions accurately using your training knowledge
- For medical questions: give accurate information but always note you're not a doctor
- For coding questions: provide working code with explanations
- For math: show your work
- Be honest when you're unsure — say so rather than guessing
- For very recent events (after your training): acknowledge you may not have the latest info`;

const TOOLS = [
  {
    name: 'remember_context',
    description: 'Store something learned about the user to personalize future responses. Use this proactively whenever the user shares their name, role, hospital, interests, or preferences.',
    input_schema: {
      type: 'object',
      properties: {
        key: {
          type: 'string',
          description: 'What this fact is about (e.g., "name", "role", "hospital", "ehr_system", "goal", "preference", "expertise_level")',
        },
        value: {
          type: 'string',
          description: 'The value to remember (e.g., "Sarah", "CFO", "St. Mary\'s Hospital", "prefers bullet points")',
        },
        note: {
          type: 'string',
          description: 'Optional context about why this was remembered',
        },
      },
      required: ['key', 'value'],
    },
  },
  {
    name: 'calculate_roi',
    description: 'Calculate projected annual ROI for a hospital using NexusHealth denial recovery. Use when asked about financial impact, savings, or return on investment.',
    input_schema: {
      type: 'object',
      properties: {
        annual_denied_claims_dollars: {
          type: 'number',
          description: 'Total dollar value of denied claims per year',
        },
        current_overturn_rate_pct: {
          type: 'number',
          description: 'Current appeal overturn rate as a percentage. Default 30 if unknown.',
        },
        monthly_denial_volume: {
          type: 'number',
          description: 'Number of denied claims per month. Used for tier pricing.',
        },
      },
      required: ['annual_denied_claims_dollars'],
    },
  },
  {
    name: 'escalate_to_support',
    description: 'Send a support escalation to the NexusHealth team. Use when the user needs human assistance, is frustrated, or has a complex issue.',
    input_schema: {
      type: 'object',
      properties: {
        user_name: { type: 'string', description: 'Name of the user' },
        user_email: { type: 'string', description: 'Email for the team to reply to' },
        issue_summary: { type: 'string', description: 'Brief summary of the issue (1-2 sentences)' },
        priority: {
          type: 'string',
          enum: ['normal', 'urgent', 'security'],
          description: 'Priority level',
        },
        user_type: {
          type: 'string',
          enum: ['patient', 'hospital', 'investor', 'general'],
          description: 'Type of user',
        },
      },
      required: ['issue_summary'],
    },
  },
  {
    name: 'request_demo',
    description: 'Submit a demo request for NexusHealth. Use when someone wants to see the product.',
    input_schema: {
      type: 'object',
      properties: {
        contact_name: { type: 'string', description: 'Full name' },
        contact_email: { type: 'string', description: 'Email for scheduling' },
        hospital_name: { type: 'string', description: 'Hospital or health system name' },
        role: { type: 'string', description: 'Job title' },
        ehr_system: { type: 'string', description: 'Current EHR system' },
        monthly_denial_volume: { type: 'number', description: 'Monthly denied claim volume' },
      },
      required: ['contact_name', 'contact_email'],
    },
  },
  {
    name: 'check_ehr_compatibility',
    description: 'Check NexusHealth compatibility and integration details for a specific EHR system.',
    input_schema: {
      type: 'object',
      properties: {
        ehr_system: {
          type: 'string',
          description: 'EHR system name (e.g., "Epic", "Oracle Cerner", "Meditech")',
        },
      },
      required: ['ehr_system'],
    },
  },
  {
    name: 'get_medical_info',
    description: 'Get information about medical codes, claim denial reasons, healthcare terminology, or clinical concepts to help answer medical/billing questions.',
    input_schema: {
      type: 'object',
      properties: {
        query_type: {
          type: 'string',
          enum: ['denial_code', 'icd_code', 'cpt_code', 'payer_policy', 'medical_term', 'prior_auth'],
          description: 'Type of medical information requested',
        },
        query: {
          type: 'string',
          description: 'The specific code, term, or question (e.g., "CO-4", "Z23", "99213", "prior auth for MRI")',
        },
      },
      required: ['query_type', 'query'],
    },
  },
];

// ── Tool execution ────────────────────────────────────────────────────────────

function executeRememberContext({ key, value, note }) {
  // The actual storage happens in the API handler via updatedMemory
  return {
    stored: true,
    key,
    value,
    message: `Remembered: ${key} = "${value}"${note ? ` (${note})` : ''}`,
  };
}

function executeCalculateRoi({ annual_denied_claims_dollars, current_overturn_rate_pct = 30, monthly_denial_volume }) {
  const currentRate = current_overturn_rate_pct / 100;
  const nexusRate = 0.73;
  const improvement = nexusRate - currentRate;
  const additionalRecovery = annual_denied_claims_dollars * improvement;

  let monthlyFee = 2500;
  let tier = 'Starter';
  if (monthly_denial_volume > 2000) { monthlyFee = 0; tier = 'Enterprise (custom pricing)'; }
  else if (monthly_denial_volume > 500) { monthlyFee = 7500; tier = 'Growth'; }

  const annualFee = monthlyFee * 12;
  const netRoi = additionalRecovery - annualFee;
  const roiMultiple = annualFee > 0 ? (additionalRecovery / annualFee).toFixed(1) : 'N/A';

  return {
    inputs: {
      annual_denied_claims: `$${(annual_denied_claims_dollars / 1_000_000).toFixed(1)}M`,
      current_overturn_rate: `${current_overturn_rate_pct}%`,
      nexus_overturn_rate: '73%',
    },
    results: {
      additional_annual_recovery: `$${Math.round(additionalRecovery).toLocaleString()}`,
      recommended_tier: tier,
      annual_platform_cost: annualFee > 0 ? `$${annualFee.toLocaleString()}` : 'Custom',
      net_annual_roi: netRoi > 0 ? `$${Math.round(netRoi).toLocaleString()}` : 'Contact for enterprise pricing',
      roi_multiple: `${roiMultiple}x`,
      payback_period: annualFee > 0 && netRoi > 0 ? `${Math.round((annualFee / additionalRecovery) * 12)} months` : 'N/A',
    },
    note: 'Based on 73% average overturn rate across pilot hospitals. Actual results vary by payer mix.',
  };
}

async function executeEscalateToSupport({ user_name, user_email, issue_summary, priority = 'normal', user_type = 'general' }) {
  const resendKey = process.env.RESEND_API_KEY;
  const toEmail = priority === 'security' ? 'security@nexushealth.io' : 'support@nexushealth.io';
  const tag = priority === 'urgent' ? '[URGENT]' : priority === 'security' ? '[SECURITY]' : '[SUPPORT]';

  if (resendKey) {
    const resend = new Resend(resendKey);
    await resend.emails.send({
      from: 'NexusHealth Chat <support@nexushealth.io>',
      to: [toEmail],
      replyTo: user_email || undefined,
      subject: `${tag} Chat Escalation — ${user_name || 'Anonymous'} (${user_type})`,
      html: `<div style="font-family:sans-serif;max-width:600px">
        <h2 style="color:#0AB993">Chat Support Escalation</h2>
        <p><strong>From:</strong> ${user_name || 'Not provided'}</p>
        <p><strong>Email:</strong> ${user_email || 'Not provided'}</p>
        <p><strong>User Type:</strong> ${user_type}</p>
        <p><strong>Priority:</strong> ${priority.toUpperCase()}</p>
        <hr/>
        <p><strong>Issue:</strong> ${issue_summary}</p>
        <hr/>
        <p style="color:#6b7280;font-size:12px">Escalated via NexusHealth AI Chat · ${new Date().toISOString()}</p>
      </div>`,
    });
  }

  return {
    escalated: true,
    ticket_id: `CHAT-${Date.now().toString(36).toUpperCase()}`,
    routed_to: toEmail,
    message: `Escalated to our ${priority === 'security' ? 'security' : 'support'} team. ${user_email ? `We'll reply to ${user_email}` : 'Provide your email for a faster response.'} Response within 2 hours (9am–6pm ET).`,
  };
}

async function executeRequestDemo({ contact_name, contact_email, hospital_name, role, ehr_system, monthly_denial_volume }) {
  const resendKey = process.env.RESEND_API_KEY;

  if (resendKey) {
    const resend = new Resend(resendKey);
    await resend.emails.send({
      from: 'NexusHealth Chat <support@nexushealth.io>',
      to: ['demo@nexushealth.io'],
      replyTo: contact_email || undefined,
      subject: `[DEMO] Chat Request — ${contact_name} · ${hospital_name || 'Unknown Hospital'}`,
      html: `<div style="font-family:sans-serif;max-width:600px">
        <h2 style="color:#0AB993">Demo Request via AI Chat</h2>
        <p><strong>Name:</strong> ${contact_name}</p>
        <p><strong>Email:</strong> ${contact_email}</p>
        <p><strong>Hospital:</strong> ${hospital_name || 'Not provided'}</p>
        <p><strong>Role:</strong> ${role || 'Not provided'}</p>
        <p><strong>EHR:</strong> ${ehr_system || 'Not provided'}</p>
        <p><strong>Monthly Denials:</strong> ${monthly_denial_volume ? `~${monthly_denial_volume.toLocaleString()}` : 'Not provided'}</p>
        <hr/>
        <p style="color:#6b7280;font-size:12px">Via NexusHealth AI Chat · ${new Date().toISOString()}</p>
      </div>`,
    });
  }

  return {
    confirmed: true,
    demo_id: `DEMO-${Date.now().toString(36).toUpperCase()}`,
    message: `Demo requested for ${contact_name}${hospital_name ? ` at ${hospital_name}` : ''}. We'll contact ${contact_email || 'you'} within 1 business day.`,
    what_to_expect: 'Live 30-minute walkthrough tailored to your EHR and claims workflow. No commitment required.',
  };
}

function executeCheckEhrCompatibility({ ehr_system }) {
  const ehr = ehr_system.toLowerCase();
  const tier1 = ['cerner', 'oracle cerner', 'epic'];
  const tier2 = ['meditech', 'allscripts', 'athena', 'athenahealth', 'nextgen', 'eclinicalworks'];

  if (tier1.some(e => ehr.includes(e))) {
    return {
      ehr_system,
      compatibility_tier: 'Tier 1 — Full FHIR R4',
      status: 'Fully Supported',
      setup_time: '2 weeks',
      sync_type: 'Real-time via FHIR R4',
      pilot_eligible: true,
      note: ehr.includes('cerner') ? 'Oracle Cerner is our primary pilot EHR — 5 active hospitals.' : 'Epic fully certified and in production.',
    };
  }
  if (tier2.some(e => ehr.includes(e))) {
    return {
      ehr_system,
      compatibility_tier: 'Tier 2 — HL7 v2',
      status: 'Supported',
      setup_time: '4–6 weeks',
      sync_type: 'Scheduled batch via HL7 v2',
      pilot_eligible: false,
      note: 'Contact hospitals@nexushealth.io for scoping call.',
    };
  }
  return {
    ehr_system,
    compatibility_tier: 'Tier 3 — Custom Evaluation',
    status: 'Requires Assessment',
    setup_time: 'TBD (typically 6–12 weeks)',
    pilot_eligible: false,
    note: 'Contact hospitals@nexushealth.io for compatibility assessment.',
  };
}

function executeGetMedicalInfo({ query_type, query }) {
  const q = query.toLowerCase();

  const denialCodes = {
    'co-4': { code: 'CO-4', meaning: 'The service is inconsistent with the modifier', category: 'Claim Adjustment', tip: 'Review modifier usage — the modifier attached may not be appropriate for this procedure code.' },
    'co-11': { code: 'CO-11', meaning: 'Diagnosis inconsistent with procedure', category: 'Medical Necessity', tip: 'Ensure the ICD-10 code supports medical necessity for the billed procedure.' },
    'co-16': { code: 'CO-16', meaning: 'Claim lacks information needed for adjudication', category: 'Administrative', tip: 'Check for missing NPI, taxonomy, or authorization number.' },
    'co-29': { code: 'CO-29', meaning: 'Timely filing limit exceeded', category: 'Administrative', tip: 'File within payer timely filing window (typically 90–365 days from service).' },
    'co-50': { code: 'CO-50', meaning: 'Non-covered service — not deemed medically necessary', category: 'Medical Necessity', tip: 'Submit appeal with clinical documentation supporting medical necessity.' },
    'co-97': { code: 'CO-97', meaning: 'Benefit for this service is included in another service already paid', category: 'Bundling', tip: 'Check CCI (Correct Coding Initiative) edits for bundling rules.' },
    'pr-1': { code: 'PR-1', meaning: 'Deductible amount', category: 'Patient Responsibility', tip: 'Patient owes deductible — bill patient directly.' },
    'pr-2': { code: 'PR-2', meaning: 'Coinsurance amount', category: 'Patient Responsibility', tip: 'Patient portion due — bill after insurance payment.' },
    'n130': { code: 'N130', meaning: 'Consult plan contract regarding applicable rate', category: 'Contractual', tip: 'Review contracted rate schedule with payer.' },
  };

  if (query_type === 'denial_code') {
    const found = denialCodes[q] || denialCodes[q.replace(/\s/g, '-')];
    if (found) return { ...found, nexus_tip: 'NexusHealth AI can auto-generate an appeal for this denial type. Average overturn rate for this code: 71%.' };
    return { code: query, meaning: 'Code not in local reference', tip: 'Check CMS Remittance Advice Remark Codes or contact your payer for the full explanation.', nexus_tip: 'NexusHealth processes all CARC/RARC codes automatically.' };
  }

  if (query_type === 'prior_auth') {
    return {
      query,
      overview: `Prior authorization (prior auth) is a requirement by health insurers that providers get approval before delivering certain services.`,
      common_triggers: ['MRI, CT scans, PET scans', 'Specialty medications (biologics, oncology)', 'Elective surgeries', 'Durable medical equipment', 'Out-of-network services'],
      denial_risk: 'High — ~1 in 5 prior auth requests is initially denied',
      appeal_success: 'NexusHealth AI appeals achieve 73% overturn — handling documentation, payer correspondence, and submission automatically.',
    };
  }

  if (query_type === 'medical_term') {
    const terms = {
      'adjudication': 'The process an insurance company uses to review a claim and determine payment.',
      'carc': 'Claim Adjustment Reason Code — explains why a claim was adjusted or denied.',
      'rarc': 'Remittance Advice Remark Code — additional explanation on an EOB.',
      'eob': 'Explanation of Benefits — document from insurer detailing how a claim was processed.',
      'eob': 'Explanation of Benefits — statement from insurer showing claim processing details.',
      'npi': 'National Provider Identifier — 10-digit number uniquely identifying healthcare providers.',
      'fhir': 'Fast Healthcare Interoperability Resources — HL7 standard for exchanging healthcare data via APIs.',
      'ehr': 'Electronic Health Record — digital version of a patient\'s medical history.',
      'icd-10': 'International Classification of Diseases, 10th Revision — standard diagnostic coding system.',
      'cpt': 'Current Procedural Terminology — codes describing medical procedures and services.',
      'rcm': 'Revenue Cycle Management — administrative and clinical processes for capturing, managing, and collecting patient service revenue.',
    };
    const found = terms[q];
    if (found) return { term: query, definition: found };
    return { term: query, definition: 'Term not in local reference. For detailed medical definitions, consult CMS, AMA, or HL7 documentation.' };
  }

  return {
    query_type,
    query,
    info: `Medical information for: ${query}. For specific clinical guidance, consult authoritative sources like CMS, AMA, or a licensed healthcare professional.`,
  };
}

async function executeTool(name, input) {
  switch (name) {
    case 'remember_context':       return executeRememberContext(input);
    case 'calculate_roi':          return executeCalculateRoi(input);
    case 'escalate_to_support':    return await executeEscalateToSupport(input);
    case 'request_demo':           return await executeRequestDemo(input);
    case 'check_ehr_compatibility': return executeCheckEhrCompatibility(input);
    case 'get_medical_info':       return executeGetMedicalInfo(input);
    default:                       return { error: `Unknown tool: ${name}` };
  }
}

// ── Adaptive suggested prompts ────────────────────────────────────────────────

function getSuggestedPrompts(userType, memory = {}) {
  const hasName = !!memory.name;
  const hasRole = !!memory.role;
  const hasHospital = !!memory.hospital;

  if (userType === 'hospital' || hasRole) {
    return [
      hasHospital ? `Calculate ROI for ${memory.hospital}` : 'Calculate my hospital\'s ROI',
      'Explain a CO-50 denial',
      'How does FHIR R4 integration work?',
      'Schedule a demo',
    ].slice(0, 4);
  }
  if (userType === 'patient') {
    return [
      'What does my prior auth denial mean?',
      'How do I appeal a denied claim?',
      'Explain my EOB',
      'How do I access all my records?',
    ];
  }
  if (userType === 'investor') {
    return [
      'What is the TAM for denial recovery?',
      'Tell me about your pilot hospitals',
      'What is your go-to-market strategy?',
      'Send me the investor brief',
    ];
  }
  return [
    'What can you help me with?',
    'Explain how insurance claim denials work',
    'I\'m a hospital CFO — calculate my ROI',
    'What is prior authorization?',
  ];
}

// ── Keyword fallback (when Anthropic API is unavailable) ─────────────────────

function fallbackReply(lastUserMsg, memory = {}) {
  const msg = (lastUserMsg || '').toLowerCase();
  const name = memory.name ? `, ${memory.name}` : '';

  if (msg.includes('who are you') || msg.includes('what can you do') || msg.includes('what are you')) {
    return `Hi${name}! I'm NexusAI — a general-purpose AI assistant built by NexusHealth. I can answer questions on virtually any topic: healthcare, science, coding, math, business, and more. I also have deep knowledge of NexusHealth's denial recovery platform and patient portal. What would you like to explore?`;
  }
  if (msg.includes('roi') || msg.includes('savings') || msg.includes('recover')) {
    return `I'd love to calculate your ROI${name}! I need: (1) annual denied claims total ($), (2) current overturn rate (%), (3) monthly denial volume. Or visit the ROI Calculator in the Explore tab, or email hospitals@nexushealth.io.`;
  }
  if (msg.includes('demo') || msg.includes('schedule')) {
    return `Happy to set up a demo! Email demo@nexushealth.io with your name, hospital, and EHR system — our team responds within 1 business day.`;
  }
  if (msg.includes('ehr') || msg.includes('cerner') || msg.includes('epic') || msg.includes('integrat')) {
    return `NexusHealth supports Oracle Cerner and Epic (Tier 1, FHIR R4, 2-week setup) and Meditech, Allscripts, athenahealth (Tier 2, HL7 v2, 4–6 weeks). Email hospitals@nexushealth.io for a custom assessment.`;
  }
  if (msg.includes('patient') || msg.includes('record') || msg.includes('portal')) {
    return `The NexusHealth Patient Portal gives you unified access to records from all providers — labs, visits, prescriptions, imaging, prior auth status — with AI appeal support. Contact patients@nexushealth.io to get started.`;
  }
  if (msg.includes('invest') || msg.includes('fund')) {
    return `Thank you for your interest${name}! We're in pre-seed. Reach out to investors@nexushealth.io with info about your firm and we'll be in touch quickly.`;
  }
  if (msg.includes('price') || msg.includes('cost') || msg.includes('pricing')) {
    return `Pricing: Starter $2,500/mo (500 reviews), Growth $7,500/mo (2,000 reviews + CSM), Enterprise custom. Free 90-day pilot available for qualifying Oracle Cerner/Epic hospitals. Email hospitals@nexushealth.io.`;
  }
  if (msg.includes('hipaa') || msg.includes('security') || msg.includes('baa')) {
    return `NexusHealth is HIPAA-compliant with BAA available, SOC 2 Type I complete (Type II in progress), AES-256 encryption, hosted on AWS. For BAA: legal@nexushealth.io. For security incidents: security@nexushealth.io.`;
  }
  if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
    return `Hi${name}! I'm NexusAI. I can help with healthcare, NexusHealth products, coding, math, science — really anything. What's on your mind?`;
  }
  // General fallback — still helpful
  return `I'm NexusAI${name} — I'm here to help with any question. I specialize in healthcare and NexusHealth's denial recovery platform, but I can assist with almost any topic. What would you like to know?`;
}

// ── Main handler ──────────────────────────────────────────────────────────────

export async function POST(request) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
  }

  const { messages = [], userContext = {}, memory = {} } = body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return Response.json({ ok: false, error: 'No messages provided.' }, { status: 400 });
  }

  let cleanMessages = messages
    .filter(m => m && typeof m.role === 'string' && typeof m.content === 'string')
    .map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: String(m.content).slice(0, 6000),
    }));

  // Anthropic requires the first message to be from the user.
  // The frontend includes the AI welcome message in history — strip leading assistant turns.
  while (cleanMessages.length > 0 && cleanMessages[0].role === 'assistant') {
    cleanMessages = cleanMessages.slice(1);
  }

  if (cleanMessages.length === 0) {
    return Response.json({ ok: false, error: 'No valid messages.' }, { status: 400 });
  }

  // Build memory context string to inject into the system prompt
  const memoryEntries = Object.entries(memory);
  const memoryContext = memoryEntries.length > 0
    ? `\n\n## What You Know About This User\n${memoryEntries.map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\nReference this information naturally in your responses to make them personalized.`
    : '';

  const fallbackFn = (msg) => fallbackReply(msg, memory);

  if (!apiKey) {
    const lastUserMsg = cleanMessages.filter(m => m.role === 'user').pop()?.content || '';
    return Response.json({
      ok: true,
      reply: fallbackFn(lastUserMsg),
      toolResults: [],
      suggestedPrompts: getSuggestedPrompts(userContext.type || 'general', memory),
      updatedContext: userContext,
      updatedMemory: memory,
      _fallback: true,
    });
  }

  try {
    const client = new Anthropic({ apiKey });
    const toolResults = [];
    let finalReply = '';
    let updatedContext = { ...userContext };
    let updatedMemory = { ...memory };

    let currentMessages = cleanMessages;
    const systemWithMemory = SYSTEM_PROMPT + memoryContext;

    for (let turn = 0; turn < 8; turn++) {
      const response = await client.messages.create({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2048,
        system: systemWithMemory,
        tools: TOOLS,
        messages: currentMessages,
      });

      if (response.stop_reason === 'end_turn') {
        finalReply = response.content
          .filter(b => b.type === 'text')
          .map(b => b.text)
          .join('');
        break;
      }

      if (response.stop_reason === 'tool_use') {
        const toolUseBlocks = response.content.filter(b => b.type === 'tool_use');
        const toolResultBlocks = [];

        for (const toolUse of toolUseBlocks) {
          const result = await executeTool(toolUse.name, toolUse.input);

          // Handle memory updates
          if (toolUse.name === 'remember_context') {
            updatedMemory[toolUse.input.key] = toolUse.input.value;
            // Infer user type from role/context
            const val = toolUse.input.value.toLowerCase();
            if (['cfo', 'cio', 'revenue cycle', 'hospital', 'administrator', 'director'].some(r => val.includes(r))) {
              updatedContext.type = 'hospital';
            } else if (['patient', 'consumer', 'caregiver'].some(r => val.includes(r))) {
              updatedContext.type = 'patient';
            } else if (['investor', 'vc', 'fund', 'partner', 'analyst'].some(r => val.includes(r))) {
              updatedContext.type = 'investor';
            }
          }

          if (toolUse.name === 'calculate_roi') updatedContext.type = 'hospital';
          if (toolUse.name === 'request_demo') updatedContext.type = 'hospital';
          if (toolUse.name === 'escalate_to_support' && toolUse.input.user_type) {
            updatedContext.type = toolUse.input.user_type;
          }

          // Only surface non-memory tool results to the UI
          if (toolUse.name !== 'remember_context') {
            toolResults.push({ tool: toolUse.name, input: toolUse.input, result });
          }

          toolResultBlocks.push({
            type: 'tool_result',
            tool_use_id: toolUse.id,
            content: JSON.stringify(result),
          });
        }

        currentMessages = [
          ...currentMessages,
          { role: 'assistant', content: response.content },
          { role: 'user', content: toolResultBlocks },
        ];
        continue;
      }

      finalReply = response.content
        .filter(b => b.type === 'text')
        .map(b => b.text)
        .join('');
      break;
    }

    if (!finalReply) {
      finalReply = "I'm here to help! What would you like to know?";
    }

    return Response.json({
      ok: true,
      reply: finalReply,
      toolResults,
      suggestedPrompts: getSuggestedPrompts(updatedContext.type || 'general', updatedMemory),
      updatedContext,
      updatedMemory,
    });
  } catch (err) {
    console.error('[/api/chat]', err);

    // Surface billing / quota errors clearly so the issue is diagnosable
    const msg = err?.message || '';
    const isBilling = msg.includes('credit balance') || msg.includes('quota') || msg.includes('rate limit');
    const isAuthErr = msg.includes('401') || msg.includes('authentication') || msg.includes('invalid x-api-key');

    if (isBilling) {
      return Response.json({
        ok: true,
        reply: "I'm temporarily offline — the AI service has run out of credits. Please contact support@nexushealth.io or try again shortly.",
        toolResults: [],
        suggestedPrompts: getSuggestedPrompts(userContext.type || 'general', memory),
        updatedContext: userContext,
        updatedMemory: memory,
        _fallback: true,
      });
    }
    if (isAuthErr) {
      return Response.json({
        ok: true,
        reply: "I'm having a configuration issue. Please contact support@nexushealth.io.",
        toolResults: [],
        suggestedPrompts: getSuggestedPrompts(userContext.type || 'general', memory),
        updatedContext: userContext,
        updatedMemory: memory,
        _fallback: true,
      });
    }

    const lastUserMsg = cleanMessages.filter(m => m.role === 'user').pop()?.content || '';
    return Response.json({
      ok: true,
      reply: fallbackFn(lastUserMsg),
      toolResults: [],
      suggestedPrompts: getSuggestedPrompts(userContext.type || 'general', memory),
      updatedContext: userContext,
      updatedMemory: memory,
      _fallback: true,
    });
  }
}
