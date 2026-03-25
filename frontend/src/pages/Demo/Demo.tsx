'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';

// ─── Design tokens ────────────────────────────────────────────────────────────
const T = '#0AB993';
const D = '#0a0f1a';
const C = '#111827';
const B = '#1e2d3d';
const G = '#10b981';
const A = '#f59e0b';
const R = '#ef4444';
const P = '#8b5cf6';

const BASE_URL = import.meta.env['VITE_API_BASE_URL'] || 'http://localhost:3001';

// ─── Types ────────────────────────────────────────────────────────────────────
interface StepDef {
  id: number;
  icon: string;
  name: string;
  sub: string;
  phi: string;
}

interface PhiTraceEvent {
  ms: number;
  event: string;
  detail: string;
}

interface PipelineStep {
  id: number;
  name: string;
  icon: string;
  system: string;
  layer: string;
  phi: string;
  duration: number;
  data: Record<string, unknown>;
}

interface PayoutResult {
  deniedAmount: number;
  confidence: number;
  expectedRecovery: number;
  nexusFee: number;
  netPayout: number;
}

interface PipelineResult {
  steps: PipelineStep[];
  appealLetter: string;
  analysisResult: Record<string, unknown>;
  routing: {
    payer: string;
    payerPortal: string;
    electronic: boolean;
    appealDeadline: string;
    deadlineDays: number;
    submissionPackage: string[];
  };
  payout: PayoutResult;
  phiTrace: PhiTraceEvent[];
  phiSummary: Record<string, unknown>;
  timing: { totalMs: number; aiMs: number };
}

// ─── Step definitions ─────────────────────────────────────────────────────────
const STEP_DEFS: StepDef[] = [
  { id:1, icon:'📥', name:'Claim Received',       sub:'POST /api/claims/submit',            phi:'PLAINTEXT — pre-encryption boundary'         },
  { id:2, icon:'🔐', name:'PHI Encrypted',        sub:'AES-256-GCM · Node.js crypto',       phi:'ENCRYPTED — 6 fields · unique IV per field'  },
  { id:3, icon:'🗄️', name:'Stored in Hub',        sub:'Supabase PostgreSQL · RLS enabled',  phi:'AT REST — encrypted JSONB blobs only'         },
  { id:4, icon:'🔬', name:'Clinical Validation',  sub:'CPT ↔ ICD-10 Rules Engine',          phi:'NO PHI — non-PHI fields only'                 },
  { id:5, icon:'🤖', name:'AI Analysis',          sub:'Claude Haiku · Anthropic API',       phi:'MINIMAL — 2 fields in-memory · cleared after' },
  { id:6, icon:'📄', name:'Appeal Generated',     sub:'Letter Parser · Routing Engine',     phi:'CLEARED — PHI wiped from working memory'      },
  { id:7, icon:'💰', name:'Provider Payout',      sub:'Success-Fee Revenue Engine',         phi:'NO PHI — financial data only'                 },
];

const PHI_FIELDS_ALL = ['patientName','patientDOB','patientMRN','memberId','serviceDate','patientAddress'];

// ─── Inline CSS ───────────────────────────────────────────────────────────────
const css = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:${D};color:#e2e8f0;font-family:'Instrument Sans',system-ui,sans-serif}
.shell{min-height:100vh;display:flex;flex-direction:column}
.bar{background:#030710;border-bottom:1px solid ${B};padding:0 28px;height:58px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:300}
.logo{display:flex;align-items:center;gap:10px;font-weight:700;font-size:17px;color:#fff}
.hex{color:${T};font-size:22px}
.badge{font-size:10px;font-weight:700;padding:2px 8px;border-radius:4px;text-transform:uppercase;letter-spacing:.08em}
.badge.demo{background:${P}22;color:${P};border:1px solid ${P}44}
.badge.live{background:${G}22;color:${G};border:1px solid ${G}44}
.badge.hipaa{background:${T}18;color:${T};border:1px solid ${T}33}
.content{display:grid;grid-template-columns:236px 1fr 272px;flex:1;min-height:0}
.steps-panel{background:#060c15;border-right:1px solid ${B};padding:20px 0;position:sticky;top:58px;height:calc(100vh - 58px);overflow-y:auto;display:flex;flex-direction:column}
.steps-hd{padding:8px 18px 12px;font-size:10px;font-weight:700;letter-spacing:.1em;color:#334155;text-transform:uppercase}
.step-row{display:flex;align-items:center;gap:10px;padding:11px 18px;cursor:pointer;border:none;background:transparent;width:100%;text-align:left;position:relative;transition:background .12s}
.step-row:hover{background:#0d1a2a}
.step-row.active{background:${T}10}
.step-row.active::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:${T};border-radius:0 2px 2px 0}
.step-row.done .step-icon-wrap{background:${G}22;border-color:${G}}
.step-row.done .step-num{color:${G}}
.step-row.active .step-icon-wrap{background:${T}22;border-color:${T};animation:pulse .8s infinite}
.step-row.active .step-num{color:${T}}
.step-icon-wrap{width:32px;height:32px;border-radius:50%;background:#1a2535;border:1.5px solid ${B};display:flex;align-items:center;justify-content:center;font-size:14px;flex-shrink:0;transition:all .2s}
.step-num{font-size:11px;font-weight:700;color:#475569}
.step-label{font-size:12px;font-weight:600;color:#94a3b8}
.step-label.active{color:#fff}
.step-label.done{color:#64748b}
.step-phi{font-size:10px;color:#334155;margin-top:1px}
.step-dur{margin-left:auto;font-size:10px;color:#334155;font-family:monospace}
.main{padding:28px 32px;overflow-y:auto}
.step-hero{margin-bottom:24px}
.step-hero-num{font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.1em;margin-bottom:6px}
.step-hero-name{font-size:24px;font-weight:800;color:#fff;display:flex;align-items:center;gap:12px}
.step-hero-system{font-size:12px;color:#475569;margin-top:4px;font-family:'JetBrains Mono',monospace}
.step-hero-layer{font-size:11px;color:#334155;margin-top:3px}
.card{background:${C};border:1px solid ${B};border-radius:12px;margin-bottom:16px;overflow:hidden}
.card-hd{padding:12px 18px;border-bottom:1px solid ${B};display:flex;align-items:center;gap:10px}
.card-title{font-size:13px;font-weight:700;color:#fff}
.card-body{padding:18px}
.phi-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;white-space:nowrap}
.phi-plain{background:${R}15;color:${R};border:1px solid ${R}33}
.phi-enc{background:${G}12;color:${G};border:1px solid ${G}30}
.phi-mem{background:${A}12;color:${A};border:1px solid ${A}30}
.phi-clear{background:${T}10;color:${T};border:1px solid ${T}28}
.phi-none{background:#1a2535;color:#475569;border:1px solid ${B}}
.dr{display:flex;justify-content:space-between;align-items:flex-start;padding:6px 0;border-bottom:1px solid #080e18;font-size:12px;gap:12px}
.dr:last-child{border-bottom:none}
.dl{color:#475569;min-width:180px;flex-shrink:0}
.dv{color:#e2e8f0;text-align:right;word-break:break-all;font-family:'JetBrains Mono',monospace;font-size:11px}
.dv.g{color:${G}}
.dv.t{color:${T}}
.dv.a{color:${A}}
.dv.r{color:${R}}
.hipaa-note{background:#060c15;border:1px solid ${T}22;border-radius:8px;padding:10px 14px;font-size:11px;color:#64748b;line-height:1.6;margin-top:12px}
.hipaa-note strong{color:${T}}
.blob-box{background:#030710;border:1px solid ${T}22;border-radius:8px;padding:12px 14px;font-family:'JetBrains Mono',monospace;font-size:10px;color:#64748b;line-height:1.8}
.blob-key{color:${T};font-weight:700}
.blob-val{color:#94a3b8}
.blob-val.ct{color:${A}}
.phi-row{display:flex;align-items:center;gap:10px;padding:7px 0;border-bottom:1px solid #080e18;font-size:12px}
.phi-row:last-child{border-bottom:none}
.phi-field{color:#94a3b8;min-width:130px;font-family:monospace}
.phi-state{flex:1}
.phi-bar{height:4px;border-radius:2px;transition:all .4s}
.letter-box{background:#030710;border:1px solid ${B};border-radius:8px;padding:20px;font-family:'JetBrains Mono',monospace;font-size:10.5px;line-height:1.8;color:#cbd5e1;white-space:pre-wrap;word-break:break-word;max-height:480px;overflow-y:auto}
.prow{display:flex;justify-content:space-between;align-items:center;padding:11px 14px;border-radius:8px;background:#0d1526;border:1px solid ${B};margin-bottom:8px}
.prow.total{background:${G}0f;border-color:${G}33}
.prow.nexus{background:${T}0a;border-color:${T}22}
.prow.zero{background:${R}08;border-color:${R}22}
.prow.value{background:${P}0a;border-color:${P}22}
.pl{font-size:13px;color:#94a3b8}
.pv{font-size:15px;font-weight:800}
.prow.total .pv{color:${G}}
.prow.nexus .pv{color:${T}}
.prow.zero .pv{color:${R}}
.prow.value .pv{color:${P}}
.phi-panel{background:#060c15;border-left:1px solid ${B};padding:20px 18px;position:sticky;top:58px;height:calc(100vh - 58px);overflow-y:auto}
.phi-panel-hd{font-size:10px;font-weight:700;letter-spacing:.1em;color:#334155;text-transform:uppercase;margin-bottom:14px}
.phi-panel-section{margin-bottom:20px}
.phi-panel-title{font-size:11px;font-weight:700;color:#64748b;text-transform:uppercase;letter-spacing:.07em;margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid ${B}}
.phi-field-item{display:flex;align-items:center;gap:8px;padding:6px 0;font-size:11px}
.pfi-name{color:#64748b;font-family:monospace;min-width:110px}
.pfi-status{font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;white-space:nowrap}
.enc{background:${G}15;color:${G}}
.plain{background:${R}15;color:${R}}
.mem{background:${A}15;color:${A}}
.clear{background:${T}12;color:${T}}
.none{background:#1a2535;color:#334155}
.trace-item{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid #0a1120;font-size:11px}
.trace-item:last-child{border-bottom:none}
.trace-ms{color:#334155;font-family:monospace;min-width:48px}
.trace-event{font-weight:700;font-size:10px;padding:2px 6px;border-radius:4px;white-space:nowrap;align-self:flex-start}
.trace-detail{color:#64748b;line-height:1.4;flex:1}
.idle-hero{text-align:center;padding:60px 20px}
.idle-icon{font-size:64px;margin-bottom:20px}
.idle-title{font-size:22px;font-weight:800;color:#fff;margin-bottom:8px}
.idle-sub{font-size:14px;color:#475569;margin-bottom:32px;line-height:1.6;max-width:480px;margin-left:auto;margin-right:auto}
.scenario-card{background:${C};border:1px solid ${B};border-radius:14px;padding:24px;text-align:left;max-width:560px;margin:0 auto 28px}
.sc-label{font-size:10px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.08em;margin-bottom:12px}
.sc-row{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid #080e18;font-size:12px}
.sc-row:last-child{border-bottom:none}
.sc-k{color:#475569}
.sc-v{color:#e2e8f0;font-family:monospace;font-size:11px}
.btn{font-size:13px;font-weight:700;padding:12px 32px;border-radius:10px;border:none;cursor:pointer;transition:opacity .15s;display:inline-flex;align-items:center;gap:8px}
.btn-t{background:${T};color:#000}
.btn-g{background:#1a2535;color:#94a3b8;border:1px solid ${B};padding:8px 18px;font-size:12px}
.btn:hover{opacity:.85}
.btn:disabled{opacity:.4;cursor:default}
.spin{display:inline-block;width:14px;height:14px;border:2px solid ${T}40;border-top-color:${T};border-radius:50%;animation:rot .7s linear infinite}
.tag{display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:700;padding:2px 8px;border-radius:4px;text-transform:uppercase;letter-spacing:.06em}
.tag-g{background:${G}15;color:${G};border:1px solid ${G}25}
.tag-r{background:${R}15;color:${R};border:1px solid ${R}25}
.tag-t{background:${T}12;color:${T};border:1px solid ${T}22}
.tag-a{background:${A}15;color:${A};border:1px solid ${A}25}
.citation{display:flex;align-items:flex-start;gap:8px;padding:6px 0;font-size:12px;color:#94a3b8;border-bottom:1px solid #080e18}
.citation:last-child{border-bottom:none}
.citation::before{content:'§';color:${T};font-weight:700;flex-shrink:0}
.doc-item{display:flex;align-items:center;gap:8px;font-size:12px;color:#94a3b8;padding:5px 0;border-bottom:1px solid #080e18}
.doc-item:last-child{border-bottom:none}
.doc-item::before{content:'□';color:${G};font-weight:700;flex-shrink:0}
@keyframes pulse{0%,100%{box-shadow:0 0 0 0 ${T}44}50%{box-shadow:0 0 0 6px ${T}00}}
@keyframes rot{to{transform:rotate(360deg)}}
@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.fade-in{animation:fadeIn .3s ease forwards}
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function phiStatus(stepId: number, field: string): { cls: string; label: string } {
  const memFields = ['patientName', 'serviceDate'];
  if (stepId < 2)  return { cls: 'plain', label: 'PLAINTEXT' };
  if (stepId === 5 && memFields.includes(field)) return { cls: 'mem', label: 'IN-MEMORY' };
  if (stepId >= 6 && memFields.includes(field)) return { cls: 'clear', label: 'CLEARED' };
  if (stepId >= 2) return { cls: 'enc', label: 'ENCRYPTED' };
  return { cls: 'none', label: '—' };
}

// ─── Sub-components ───────────────────────────────────────────────────────────
function DataRow({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="dr">
      <span className="dl">{label}</span>
      <span className={'dv' + (color ? ' ' + color : '')}>{value}</span>
    </div>
  );
}

function PhiBadge({ status }: { status?: string }) {
  if (!status) return null;
  let cls = 'phi-none';
  if (status.startsWith('PLAINTEXT')) cls = 'phi-plain';
  else if (status.startsWith('ENCRYPTED') || status.startsWith('AT REST')) cls = 'phi-enc';
  else if (status.startsWith('MINIMAL')) cls = 'phi-mem';
  else if (status.startsWith('CLEARED') || status.startsWith('NO PHI')) cls = 'phi-clear';
  return <span className={'phi-badge ' + cls}>{status.split(' — ')[0]}</span>;
}

function StepContent({ step, result, animatingLetter, letterText }: {
  step: PipelineStep | null;
  result: PipelineResult | null;
  animatingLetter: boolean;
  letterText: string;
}) {
  if (!step) return null;
  const d = (step.data || {}) as Record<string, unknown>;

  return (
    <div className="fade-in">
      <div className="step-hero">
        <div className="step-hero-num">Step {step.id} of 7 · {step.duration}ms</div>
        <div className="step-hero-name">
          <span>{step.icon}</span>
          {step.name}
          <PhiBadge status={step.phi} />
        </div>
        <div className="step-hero-system">{step.system}</div>
        <div className="step-hero-layer">{step.layer}</div>
      </div>

      {/* STEP 1 — CLAIM RECEIVED */}
      {step.id === 1 && d['rawFields'] && (
        <>
          <div className="card">
            <div className="card-hd"><span className="card-title">Claim Fields — Pre-Encryption</span></div>
            <div className="card-body">
              <div style={{ marginBottom:16 }}>
                <div style={{ fontSize:10, color:'#475569', textTransform:'uppercase', letterSpacing:'.07em', marginBottom:8 }}>Non-PHI (plaintext — safe to query)</div>
                {Object.entries(d['rawFields'] as Record<string, unknown>).filter(([k]) => k !== 'phiFields').map(([k,v]) => (
                  <DataRow key={k} label={k} value={String(v)} />
                ))}
              </div>
              <div>
                <div style={{ fontSize:10, color:R, textTransform:'uppercase', letterSpacing:'.07em', marginBottom:8 }}>PHI Fields (masked — encryption pending)</div>
                {((d['rawFields'] as Record<string, unknown>)['phiFields'] as Array<{field: string; value: string}> || []).map(f => (
                  <div key={f.field} className="phi-field-item">
                    <span className="pfi-name">{f.field}</span>
                    <span className="pfi-status plain">PLAINTEXT</span>
                    <span style={{ fontSize:11, color:'#334155', fontFamily:'monospace' }}>{f.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">Validation Results</span></div>
            <div className="card-body">
              {Object.entries(d['validation'] as Record<string, string> || {}).map(([k,v]) => (
                <DataRow key={k} label={k} value={v} color={v.startsWith('PASS') ? 'g' : 'r'} />
              ))}
            </div>
          </div>
          <div className="hipaa-note"><strong>HIPAA §164.312(e)(2)(ii)</strong> — Transmission security. All data transmitted over HTTPS/TLS 1.3. PHI held in-process memory only — not yet persisted.</div>
        </>
      )}

      {/* STEP 2 — PHI ENCRYPTED */}
      {step.id === 2 && (
        <>
          <div className="card">
            <div className="card-hd"><span className="card-title">Encryption Specifications</span></div>
            <div className="card-body">
              <DataRow label="Algorithm" value={String(d['algorithm'])} color="t" />
              <DataRow label="Key Length" value={String(d['keyLength'])} />
              <DataRow label="IV Length" value={String(d['ivLength'])} />
              <DataRow label="Auth Tag" value={String(d['authTagLength'])} />
              <DataRow label="Key Source" value={String(d['keyManagement'])} />
              <DataRow label="Patient Token (SHA-256)" value={String(d['patientToken'])} color="t" />
            </div>
          </div>
          {d['sampleEncryptedBlob'] && (
            <div className="card">
              <div className="card-hd"><span className="card-title">Sample Encrypted Blob — serviceDate field</span></div>
              <div className="card-body">
                <div className="blob-box">
                  {([
                    ['__phi', 'true'],
                    ['field', '"' + (d['sampleEncryptedBlob'] as Record<string, string>)['field'] + '"'],
                    ['iv', '"' + (d['sampleEncryptedBlob'] as Record<string, string>)['iv'] + '"'],
                    ['authTag', '"' + (d['sampleEncryptedBlob'] as Record<string, string>)['authTag'] + '"'],
                    ['ciphertext', '"' + (d['sampleEncryptedBlob'] as Record<string, string>)['ciphertext'] + '"'],
                    ['algorithm', '"' + (d['sampleEncryptedBlob'] as Record<string, string>)['algorithm'] + '"'],
                  ] as [string, string][]).map(([k,v]) => (
                    <div key={k}><span className="blob-key">  &quot;{k}&quot;: </span><span className={k==='ciphertext'?'blob-val ct':'blob-val'}>{v}</span></div>
                  ))}
                </div>
                <div style={{ fontSize:11, color:'#334155', marginTop:10 }}>{String((d['sampleEncryptedBlob'] as Record<string, string>)['note'] || '')}</div>
              </div>
            </div>
          )}
          <div className="card">
            <div className="card-hd"><span className="card-title">Before → After</span></div>
            <div className="card-body">
              {((d['beforeAfter'] as Array<{field: string; before: string; after: string; storedAs: string}>) || []).map(f => (
                <div key={f.field} className="phi-field-item" style={{ flexDirection:'column', alignItems:'flex-start', gap:4, paddingBottom:10, borderBottom:'1px solid #080e18', marginBottom:10 }}>
                  <div style={{ fontFamily:'monospace', color:T, fontSize:11, fontWeight:700 }}>{f.field}</div>
                  <div style={{ fontSize:11 }}><span style={{ color:R }}>Before: </span><span style={{ color:'#94a3b8' }}>{f.before}</span></div>
                  <div style={{ fontSize:11 }}><span style={{ color:G }}>After: </span><span style={{ color:'#94a3b8' }}>{f.after}</span></div>
                  <div style={{ fontSize:10, color:'#334155' }}>Stored as: {f.storedAs}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="hipaa-note"><strong>HIPAA §164.312(a)(2)(iv)</strong> — Encryption and decryption. Each field encrypted with a unique 128-bit IV — identical values produce different ciphertexts, preventing correlation attacks.</div>
        </>
      )}

      {/* STEP 3 — STORED */}
      {step.id === 3 && d['columnsStored'] && (
        <>
          <div className="card">
            <div className="card-hd"><span className="card-title">Database Schema — claims table</span></div>
            <div className="card-body">
              <div style={{ marginBottom:14 }}>
                <div style={{ fontSize:10, color:G, textTransform:'uppercase', letterSpacing:'.07em', marginBottom:8, fontWeight:700 }}>Plaintext Columns (safe to index / query)</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {((d['columnsStored'] as Record<string, string[]>)['plaintext'] || []).map(c => (
                    <span key={c} className="tag tag-g">{c}</span>
                  ))}
                </div>
              </div>
              <div>
                <div style={{ fontSize:10, color:R, textTransform:'uppercase', letterSpacing:'.07em', marginBottom:8, fontWeight:700 }}>Encrypted JSONB Columns (PHI — AES-256-GCM blobs)</div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                  {((d['columnsStored'] as Record<string, string[]>)['encrypted'] || []).map(c => (
                    <span key={c} className="tag tag-r">{c}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">Security Controls</span></div>
            <div className="card-body">
              <DataRow label="Row-Level Security" value={String(d['rowLevelSecurity'])} />
              <DataRow label="Stage" value="VALIDATED" color="t" />
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">Audit Log Entry</span></div>
            <div className="card-body">
              {Object.entries(d['auditLogEntry'] as Record<string, unknown> || {}).map(([k,v]) => (
                <DataRow key={k} label={k} value={String(v)} color={k==='phiLogged'?'g':undefined} />
              ))}
            </div>
          </div>
          <div className="hipaa-note"><strong>HIPAA §164.312(a)(1)</strong> — Access control. Row-Level Security ensures Fisher-Titus can only query <strong>their own claims</strong>. <strong>§164.312(b)</strong> — Audit controls. Every data access event logged with action, resource, and timestamp — never PHI values.</div>
        </>
      )}

      {/* STEP 4 — CLINICAL VALIDATION */}
      {step.id === 4 && d['denialCodeAnalysis'] && (
        <>
          <div className="card">
            <div className="card-hd"><span className="card-title">Denial Code Classification — CO-4</span></div>
            <div className="card-body">
              {Object.entries(d['denialCodeAnalysis'] as Record<string, unknown> || {}).map(([k,v]) => (
                <DataRow key={k} label={k} value={String(v)} color={k==='appealability'?'g':k==='strategy'?'t':undefined} />
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-hd">
              <span className="card-title">CPT ↔ ICD-10 Validation</span>
              <span className="tag tag-g" style={{ marginLeft:'auto' }}>PASS</span>
            </div>
            <div className="card-body">
              {Object.entries(d['clinicalValidation'] as Record<string, unknown> || {}).map(([k,v]) => (
                <DataRow key={k} label={k} value={String(v)} color={k==='result'?'g':k==='note'?'t':undefined} />
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">Payer Routing</span></div>
            <div className="card-body">
              {Object.entries(d['payerRouting'] as Record<string, unknown> || {}).map(([k,v]) => (
                <DataRow key={k} label={k} value={String(v)} color={k==='method'?'t':undefined} />
              ))}
            </div>
          </div>
          <div className="hipaa-note"><strong>Minimum Necessary Standard (§164.502(b))</strong> — Clinical validation uses only CPT code, ICD-10 code, and denial code. No PHI fields accessed at this step.</div>
        </>
      )}

      {/* STEP 5 — AI ANALYSIS */}
      {step.id === 5 && (
        <>
          <div className="card" style={{ border:'1px solid '+P+'44', background:P+'08' }}>
            <div className="card-hd" style={{ borderColor:P+'33' }}>
              <span className="card-title">PHI Access — Minimum Necessary Disclosure</span>
              <span className="tag" style={{ background:A+'15', color:A, border:'1px solid '+A+'30', marginLeft:'auto' }}>HIPAA §164.502(b)</span>
            </div>
            <div className="card-body">
              <div style={{ marginBottom:12 }}>
                <div style={{ fontSize:11, color:A, fontWeight:700, marginBottom:6 }}>Decrypted in-memory for AI prompt (2 of 6 PHI fields):</div>
                <div style={{ display:'flex', gap:8, marginBottom:12 }}>
                  <span className="tag" style={{ background:A+'15', color:A, border:'1px solid '+A+'30' }}>patientName → letter salutation</span>
                  <span className="tag" style={{ background:A+'15', color:A, border:'1px solid '+A+'30' }}>serviceDate → claim reference</span>
                </div>
                <div style={{ fontSize:11, color:G, fontWeight:700, marginBottom:6 }}>Remaining 4 PHI fields — NEVER decrypted:</div>
                <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  {['patientDOB','patientMRN','memberId','patientAddress'].map(f => (
                    <span key={f} className="tag tag-g">{f}</span>
                  ))}
                </div>
              </div>
              <div style={{ fontSize:11, color:'#64748b', lineHeight:1.6, padding:'10px 12px', background:'#0d1526', borderRadius:7 }}>
                PHI decrypted in-memory → used in AI prompt → <strong style={{ color:T }}>cleared immediately after</strong>. Not logged. Not stored. Not returned in response.
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">AI Call Details</span></div>
            <div className="card-body">
              {Object.entries(d).map(([k,v]) => {
                if (Array.isArray(v)) return null;
                return <DataRow key={k} label={k} value={String(v)} color={k==='model'?'t':k==='aiDurationMs'?'a':undefined} />;
              })}
            </div>
          </div>
          <div className="hipaa-note">
            <strong>HIPAA §164.308(a)(3)</strong> — Workforce access controls. Claude Haiku receives the minimum necessary PHI (2 fields) for appeal letter personalization.<br />
            <strong>Business Associate Agreement:</strong> Anthropic operates under BAA for HIPAA-covered entities. API calls are not used for model training per Anthropic Business Agreement.
          </div>
        </>
      )}

      {/* STEP 6 — APPEAL GENERATED */}
      {step.id === 6 && result && (
        <>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:16 }}>
            <div className="card" style={{ marginBottom:0 }}>
              <div className="card-hd"><span className="card-title">Confidence Score</span></div>
              <div className="card-body">
                <div style={{ textAlign:'center' }}>
                  <div style={{ fontSize:42, fontWeight:800, color: (result.payout?.confidence ?? 0) >= 0.8 ? G : A }}>
                    {Math.round((result.payout?.confidence || 0) * 100)}%
                  </div>
                  <div style={{ fontSize:11, color:'#475569', marginTop:6 }}>Recovery probability</div>
                  <div style={{ fontSize:10, color:'#334155', marginTop:4 }}>avgRecovery × 0.5 + clinical × 0.15 + AI × 0.25</div>
                </div>
              </div>
            </div>
            <div className="card" style={{ marginBottom:0 }}>
              <div className="card-hd"><span className="card-title">Submission Routing</span></div>
              <div className="card-body">
                {d['routing'] && Object.entries({
                  Payer: (d['routing'] as Record<string, unknown>)['payer'],
                  Deadline: (d['routing'] as Record<string, unknown>)['appealDeadline'],
                  Method: (d['routing'] as Record<string, unknown>)['electronic'] ? 'Online Portal' : 'Fax/Mail',
                  'Days Remaining': (d['routing'] as Record<string, unknown>)['deadlineDays'] + ' days',
                }).map(([k,v]) => <DataRow key={k} label={k} value={String(v)} color={k==='Deadline'?'a':undefined} />)}
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">Primary Argument</span></div>
            <div className="card-body">
              <div style={{ fontSize:13, color:'#e2e8f0', lineHeight:1.7, marginBottom:12 }}>{String(d['primaryArgument'] || '')}</div>
              <div style={{ fontSize:10, color:'#475569', textTransform:'uppercase', letterSpacing:'.07em', marginBottom:8 }}>Regulatory Citations</div>
              {((d['regulatoryCitations'] as string[]) || []).map((c, i) => <div key={i} className="citation">{c}</div>)}
            </div>
          </div>
          <div className="card">
            <div className="card-hd">
              <span className="card-title">AI-Generated Appeal Letter</span>
              <button className="btn btn-g" style={{ marginLeft:'auto', fontSize:11 }} onClick={() => navigator.clipboard?.writeText(result.appealLetter || '')}>Copy</button>
            </div>
            <div className="card-body" style={{ padding:0 }}>
              <div className="letter-box">{animatingLetter ? letterText : (result.appealLetter || '')}</div>
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">Submission Package Checklist</span></div>
            <div className="card-body">
              {((d['routing'] as Record<string, string[]>)?.['submissionPackage'] || []).map((doc, i) => <div key={i} className="doc-item">{doc}</div>)}
            </div>
          </div>
        </>
      )}

      {/* STEP 7 — PAYOUT */}
      {step.id === 7 && result?.payout && (
        <>
          <div className="card">
            <div className="card-hd"><span className="card-title">Revenue Recovery Calculation</span></div>
            <div className="card-body">
              <div className="prow"><span className="pl">Original Denied Claim</span><span className="pv" style={{ color:'#e2e8f0' }}>${result.payout.deniedAmount?.toFixed(2)}</span></div>
              <div className="prow"><span className="pl">AI Recovery Confidence</span><span className="pv" style={{ color: result.payout.confidence >= 0.8 ? G : A }}>{Math.round((result.payout.confidence||0)*100)}%</span></div>
              <div className="prow"><span className="pl">Expected Recovery</span><span className="pv" style={{ color:A }}>${result.payout.expectedRecovery?.toFixed(2)}</span></div>
              <div className="prow nexus"><span className="pl">NexusHealth Fee (3% success fee)</span><span className="pv">− ${result.payout.nexusFee?.toFixed(2)}</span></div>
              <div className="prow total"><span className="pl" style={{ fontWeight:700, color:'#fff' }}>Net Provider Payout</span><span className="pv">${result.payout.netPayout?.toFixed(2)}</span></div>
              <div className="prow zero"><span className="pl">Without NexusHealth</span><span className="pv">$0.00</span></div>
              <div className="prow value"><span className="pl" style={{ fontWeight:700, color:'#c4b5fd' }}>NexusHealth Value Add</span><span className="pv">+${result.payout.netPayout?.toFixed(2)}</span></div>
            </div>
          </div>
          <div className="card">
            <div className="card-hd"><span className="card-title">Business Model</span></div>
            <div className="card-body">
              <DataRow label="Fee Structure" value="3% of recovered amount" color="t" />
              <DataRow label="Fee Charged If Appeal Fails" value="$0.00 — success-only model" color="g" />
              <DataRow label="Hospital Pays Upfront" value="$0.00" color="g" />
              <DataRow label="Payment Trigger" value="Payer confirms reversal and sends payment" />
              <DataRow label="Projected NexusHealth Revenue" value={`$${result.payout.nexusFee?.toFixed(2)} per claim`} color="t" />
            </div>
          </div>
          <div className="hipaa-note">
            <strong>Pipeline complete.</strong> PHI remains encrypted in Supabase. The net payout calculation uses only claimAmount and confidence score — both non-PHI. No PHI involved in any financial processing.
          </div>
        </>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function Demo() {
  const [status, setStatus]             = useState<'idle' | 'loading' | 'done'>('idle');
  const [result, setResult]             = useState<PipelineResult | null>(null);
  const [activeStep, setActiveStep]     = useState<number | null>(null);
  const [error, setError]               = useState<string | null>(null);
  const [letterText, setLetterText]     = useState('');
  const [animatingLetter, setAnimLetter] = useState(false);
  const letterRef = useRef<HTMLDivElement>(null);

  // CSS injection
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = css;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  // Typewriter effect for appeal letter
  useEffect(() => {
    if (activeStep === 6 && result?.appealLetter && status === 'done') {
      setLetterText('');
      setAnimLetter(true);
      let i = 0;
      const letter = result.appealLetter;
      const iv = setInterval(() => {
        i += 4;
        setLetterText(letter.slice(0, i));
        if (i >= letter.length) { clearInterval(iv); setAnimLetter(false); }
      }, 8);
      return () => clearInterval(iv);
    }
  }, [activeStep, result, status]);

  const runDemo = useCallback(async () => {
    setStatus('loading');
    setResult(null);
    setActiveStep(1);
    setError(null);

    try {
      const res  = await fetch(`${BASE_URL}/api/demo/pipeline`, { method: 'POST' });
      const data = await res.json() as PipelineResult;
      setResult(data);
      setStatus('done');

      // Animate through steps
      let step = 1;
      const advance = () => {
        setActiveStep(step);
        step++;
        if (step <= 7) setTimeout(advance, 1400);
      };
      setTimeout(advance, 400);
    } catch (e) {
      setError((e as Error).message);
      setStatus('idle');
    }
  }, []);

  const resetDemo = () => {
    setStatus('idle');
    setResult(null);
    setActiveStep(null);
    setLetterText('');
  };

  const activeStepData = result?.steps?.find(s => s.id === activeStep) ?? null;
  const phiTrace       = result?.phiTrace || [];

  return (
    <div className="shell">
      {/* Top bar */}
      <div className="bar">
        <div style={{ display:'flex', alignItems:'center', gap:14 }}>
          <div className="logo"><span className="hex">⬡</span> NexusHealth</div>
          <span className="badge demo">Claims Recovery Demo</span>
          {status === 'done' && <span className="badge live">● Live</span>}
          <span className="badge hipaa">HIPAA Compliant</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          {result?.timing && (
            <span style={{ fontSize:12, color:'#475569', fontFamily:'monospace' }}>
              {result.timing.totalMs}ms total · {result.timing.aiMs}ms AI
            </span>
          )}
          {status !== 'idle' && (
            <button className="btn btn-g" onClick={resetDemo}>↺ Reset</button>
          )}
          <Link to="/v2/claims-hub" style={{ color:T, textDecoration:'none', fontSize:12, fontWeight:600 }}>Claims Hub →</Link>
        </div>
      </div>

      <div className="content">

        {/* Left: Step list */}
        <div className="steps-panel">
          <div className="steps-hd">Pipeline Steps</div>
          {STEP_DEFS.map(s => {
            const isDone   = activeStep != null && s.id < activeStep;
            const isActive = s.id === activeStep;
            const stepData = result?.steps?.find(x => x.id === s.id);
            return (
              <button
                key={s.id}
                className={'step-row' + (isActive?' active':'') + (isDone?' done':'')}
                onClick={() => result && setActiveStep(s.id)}
              >
                <div className="step-icon-wrap">
                  {isDone
                    ? <span style={{ color:G, fontWeight:800, fontSize:13 }}>✓</span>
                    : isActive && status === 'loading' && !result
                    ? <span className="spin" />
                    : <span>{s.icon}</span>}
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div className={'step-label' + (isActive?' active':isDone?' done':'')}>{s.name}</div>
                  <div className="step-phi">{s.phi.split(' — ')[0]}</div>
                </div>
                {stepData?.duration && <span className="step-dur">{stepData.duration}ms</span>}
              </button>
            );
          })}

          {/* Summary at bottom */}
          {result?.payout && (
            <div style={{ marginTop:'auto', padding:'16px 18px', borderTop:'1px solid '+B }}>
              <div style={{ fontSize:10, color:'#334155', textTransform:'uppercase', letterSpacing:'.07em', marginBottom:8 }}>Recovery Summary</div>
              {([
                ['Denied', '$' + result.payout.deniedAmount?.toFixed(2), R],
                ['Confidence', Math.round((result.payout.confidence||0)*100)+'%', G],
                ['Recovery', '$' + result.payout.expectedRecovery?.toFixed(2), A],
                ['NexusH Fee', '$' + result.payout.nexusFee?.toFixed(2), T],
                ['Net Payout', '$' + result.payout.netPayout?.toFixed(2), G],
              ] as [string, string, string][]).map(([l,v,c]) => (
                <div key={l} style={{ display:'flex', justifyContent:'space-between', fontSize:11, padding:'4px 0', borderBottom:'1px solid #0a0f1a' }}>
                  <span style={{ color:'#475569' }}>{l}</span>
                  <span style={{ color:c, fontWeight:700, fontFamily:'monospace' }}>{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Center: Active content */}
        <div className="main">
          {status === 'idle' && (
            <div className="idle-hero">
              <div className="idle-icon">⬡</div>
              <div className="idle-title">NexusHealth Claims Recovery</div>
              <div className="idle-sub">
                Watch the full pipeline — from denied claim to AI-generated appeal letter —
                with real AES-256-GCM encryption and a live Claude Haiku API call.
                Approximately 6–10 seconds end-to-end.
              </div>

              <div className="scenario-card">
                <div className="sc-label">Demo Scenario — Denied Claim</div>
                {([
                  ['Hospital',    'Fisher-Titus Medical Center (Norwalk, OH)'],
                  ['Payer',       'Aetna'],
                  ['Denial Code', 'CO-4 — Service not covered'],
                  ['Reason',      'ECG performed without documented cardiac risk factors'],
                  ['Procedure',   '93000 — Electrocardiogram, routine ECG'],
                  ['Diagnosis',   'I10 — Essential Hypertension'],
                  ['Claim Amount','$847.50'],
                  ['Strategy',    'Appeal: I10 IS a cardiac risk factor per AHA/ACC 2023'],
                ] as [string, string][]).map(([k,v]) => (
                  <div key={k} className="sc-row">
                    <span className="sc-k">{k}</span>
                    <span className="sc-v">{v}</span>
                  </div>
                ))}
              </div>

              <button className="btn btn-t" onClick={runDemo} disabled={status === 'loading'}>
                ▶ Run Live Demo
              </button>
              {error && <div style={{ color:R, fontSize:12, marginTop:12 }}>{error}</div>}
            </div>
          )}

          {status === 'loading' && !activeStepData && (
            <div style={{ textAlign:'center', padding:'80px 20px', color:'#475569' }}>
              <span className="spin" style={{ width:24, height:24, borderWidth:3 }} />
              <div style={{ marginTop:16, fontSize:14 }}>Initiating pipeline…</div>
            </div>
          )}

          {(status === 'loading' || status === 'done') && activeStepData && (
            <StepContent
              step={activeStepData}
              result={result}
              animatingLetter={animatingLetter}
              letterText={letterText}
            />
          )}
        </div>

        {/* Right: PHI security panel */}
        <div className="phi-panel">
          <div className="phi-panel-hd">PHI Security Status</div>

          <div className="phi-panel-section">
            <div className="phi-panel-title">Field Status</div>
            {PHI_FIELDS_ALL.map(field => {
              const s = phiStatus(activeStep || 0, field);
              return (
                <div key={field} className="phi-field-item">
                  <span className="pfi-name">{field}</span>
                  <span className={'pfi-status ' + s.cls}>{s.label}</span>
                </div>
              );
            })}
          </div>

          <div className="phi-panel-section">
            <div className="phi-panel-title">Storage Layer</div>
            {([
              ['Database',    (activeStep ?? 0) >= 3 ? 'AES-256-GCM encrypted JSONB' : '—', (activeStep ?? 0) >= 3 ? G : '#334155'],
              ['Working mem', (activeStep ?? 0) === 5 ? '2 fields decrypted' : (activeStep ?? 0) >= 6 ? 'Cleared' : '—', (activeStep ?? 0) === 5 ? A : (activeStep ?? 0) >= 6 ? T : '#334155'],
              ['API response','No PHI returned', G],
              ['Audit log',  'Field names only', G],
              ['AI prompt',  (activeStep ?? 0) === 5 ? '2 fields only' : (activeStep ?? 0) >= 6 ? 'Cleared' : '—', (activeStep ?? 0) === 5 ? A : (activeStep ?? 0) >= 6 ? G : '#334155'],
            ] as [string, string, string][]).map(([l,v,c]) => (
              <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:'1px solid #0a1120', fontSize:11 }}>
                <span style={{ color:'#475569' }}>{l}</span>
                <span style={{ color:c, fontWeight:600, fontFamily:'monospace', fontSize:10, textAlign:'right', maxWidth:120 }}>{v}</span>
              </div>
            ))}
          </div>

          {phiTrace.length > 0 && (
            <div className="phi-panel-section">
              <div className="phi-panel-title">PHI Lifecycle Events</div>
              {phiTrace.map((e, i) => (
                <div key={i} className="trace-item">
                  <span className="trace-ms">+{e.ms}ms</span>
                  <div>
                    <div>
                      <span className={'trace-event ' + (
                        e.event === 'RECEIVED_PLAINTEXT' ? 'plain' :
                        e.event === 'ENCRYPTED' ? 'enc' :
                        e.event === 'DECRYPTED_IN_MEMORY' ? 'mem' :
                        e.event === 'PHI_CLEARED' || e.event === 'STORED_ENCRYPTED' ? 'clear' : 'none'
                      )}>{e.event}</span>
                    </div>
                    <div className="trace-detail" style={{ marginTop:4 }}>{e.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!activeStep && (
            <div style={{ color:'#334155', fontSize:12, textAlign:'center', paddingTop:20 }}>
              Run the demo to see PHI lifecycle events in real time
            </div>
          )}

          <div style={{ marginTop:'auto', paddingTop:20, borderTop:'1px solid '+B }} ref={letterRef}>
            <div style={{ fontSize:10, color:'#334155', textTransform:'uppercase', letterSpacing:'.07em', marginBottom:8 }}>Compliance</div>
            {['HIPAA §164.312(a)(2)(iv)', 'HIPAA §164.312(b)', 'HIPAA §164.502(b)', 'HIPAA §164.308(a)(3)', 'AES-256-GCM Encryption', 'Supabase RLS'].map(c => (
              <div key={c} style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#475569', padding:'3px 0' }}>
                <span style={{ color:G, fontWeight:700 }}>✓</span> {c}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
