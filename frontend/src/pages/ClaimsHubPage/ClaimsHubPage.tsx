import { useEffect, useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';

// ─── Design tokens ────────────────────────────────────────────────────────────
const T = '#0AB993';
const D = '#0a0f1a';
const C = '#111827';
const B = '#1e2d3d';
const R = '#ef4444';
const A = '#f59e0b';
const G = '#10b981';
const P = '#8b5cf6';

const BASE_URL = import.meta.env['VITE_API_BASE_URL'] || 'http://localhost:3001';

// ─── Constants ────────────────────────────────────────────────────────────────
const PIPELINE = ['RECEIVED','VALIDATED','QUEUED','ANALYZING','APPEAL_READY','SUBMITTED','RESOLVED'] as const;
type Stage = typeof PIPELINE[number];

const SC: Record<Stage, string> = {
  RECEIVED: '#475569', VALIDATED: T, QUEUED: A, ANALYZING: P,
  APPEAL_READY: G, SUBMITTED: '#3b82f6', RESOLVED: '#64748b',
};
const SI: Record<Stage, string> = {
  RECEIVED: '📥', VALIDATED: '✅', QUEUED: '⏳', ANALYZING: '🤖',
  APPEAL_READY: '📄', SUBMITTED: '📤', RESOLVED: '🏁',
};

const NEXUS_FEE_RATE = 0.03;

// ─── Types ────────────────────────────────────────────────────────────────────
interface Claim {
  claimId: string;
  hospitalId: string;
  stage: Stage;
  payer: string;
  denialCode: string;
  denialReason: string;
  procedureCode: string;
  procedureName: string;
  diagnosisCode: string;
  diagnosisName: string;
  claimAmount: number;
  aiConfidence: number | null;
  appealDeadline: string;
  submittedAt: string;
  updatedAt: string;
  appealLetter?: string | null;
  analysisResult?: AnalysisResult | null;
  routing?: ClaimRouting | null;
}

interface AnalysisResult {
  denialCategory?: string;
  appealability?: string;
  primaryArgument?: string;
  clinicalValidation?: { valid: boolean; note?: string };
  estimatedResolutionDays?: number;
  escalationPath?: string;
  regulatoryCitations?: string[];
  suggestedDocumentation?: string[];
}

interface ClaimRouting {
  payer: string;
  payerPortal?: string;
  electronic: boolean;
  appealDeadline: string;
  deadlineDays: number;
  submissionPackage?: string[];
}

interface HubStats {
  byCode?: Record<string, number>;
  byPayer?: Record<string, number>;
}

interface AuditEntry {
  timestamp: string;
  action: string;
  resource: string;
  detail: string;
}

interface AnalyzeResponse {
  success: boolean;
  confidence?: number;
  appealLetter?: string;
  analysisResult?: AnalysisResult;
  routing?: ClaimRouting;
  error?: string;
}

interface SubmitResponse {
  success: boolean;
  claimId?: string;
  stage?: string;
  phiEncrypted?: { fieldsEncrypted: string[] };
  auditId?: string;
  error?: string;
}

// ─── Log steps ────────────────────────────────────────────────────────────────
const LOG_STEPS = (c: Claim) => [
  [0,    '🔍 Fetching claim ' + c.claimId?.slice(0,24) + '… from Claims Hub'],
  [280,  '🔐 Decrypting PHI fields in memory (patientName, serviceDate)'],
  [520,  '✅ PHI decrypted. Running CPT ↔ ICD-10 clinical validation'],
  [780,  '🔬 Procedure ' + c.procedureCode + ' — ' + c.procedureName],
  [1050, '🩺 Diagnosis ' + c.diagnosisCode + ' — ' + c.diagnosisName],
  [1300, '📋 Denial code ' + c.denialCode + ' classified — checking appealability'],
  [1600, '🌐 Connecting to Claude Haiku (claude-haiku-4-5-20251001)'],
  [2100, '🤖 AI analyzing denial reason and applicable regulations'],
  [2900, '📝 Generating appeal letter with regulatory citations'],
  [3700, '⚖️  Adding payer-specific submission routing — ' + c.payer],
  [4200, '🧮 Calculating recovery confidence score'],
  [4500, '🧹 Clearing PHI from working memory'],
  [4700, '📊 Updating stage → APPEAL_READY'],
  [4900, '✓  Analysis complete'],
] as [number, string][];

// ─── Inline CSS ───────────────────────────────────────────────────────────────
const css = `
*{box-sizing:border-box;margin:0;padding:0}
body{background:${D};color:#e2e8f0;font-family:'Instrument Sans',system-ui,sans-serif}
.shell{min-height:100vh;display:flex;flex-direction:column}
.bar{background:#060c15;border-bottom:1px solid ${B};padding:0 28px;height:56px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:200}
.logo{display:flex;align-items:center;gap:10px;font-weight:700;font-size:17px;color:#fff}
.hex{color:${T};font-size:21px}
.badge{font-size:10px;font-weight:700;padding:2px 8px;border-radius:4px;background:${T}22;color:${T};border:1px solid ${T}44;text-transform:uppercase;letter-spacing:.08em}
.body{display:grid;grid-template-columns:220px 1fr;flex:1;min-height:0}
.side{background:#060c15;border-right:1px solid ${B};padding:16px 0;display:flex;flex-direction:column;position:sticky;top:56px;height:calc(100vh - 56px);overflow-y:auto}
.side-hd{padding:8px 16px 4px;font-size:10px;font-weight:700;letter-spacing:.1em;color:#334155;text-transform:uppercase}
.nav{display:flex;align-items:center;gap:9px;padding:9px 16px;font-size:13px;color:#64748b;cursor:pointer;border:none;background:transparent;width:100%;text-align:left;transition:all .12s;position:relative}
.nav:hover{background:#0d1a2a;color:#e2e8f0}
.nav.on{background:${T}14;color:${T};font-weight:600}
.nav.on::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:${T};border-radius:0 2px 2px 0}
.nbadge{margin-left:auto;font-size:10px;background:${R};color:#fff;padding:1px 6px;border-radius:10px;font-weight:700}
.nbadge.g{background:${G};color:#000}
.main{padding:28px;overflow-y:auto}
.ph{margin-bottom:22px}
.pt{font-size:22px;font-weight:800;color:#fff}
.ps{font-size:13px;color:#475569;margin-top:3px}
.kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-bottom:24px}
.kcard{background:${C};border:1px solid ${B};border-radius:12px;padding:18px 20px}
.kl{font-size:11px;color:#475569;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px;font-weight:600}
.kv{font-size:26px;font-weight:800;color:#fff}
.kv.t{color:${T}} .kv.r{color:${R}} .kv.a{color:${A}} .kv.g{color:${G}}
.kd{font-size:12px;color:${G};margin-top:4px}
.card{background:${C};border:1px solid ${B};border-radius:12px;margin-bottom:20px;overflow:hidden}
.card-hd{padding:14px 20px;border-bottom:1px solid ${B};display:flex;align-items:center;justify-content:space-between}
.card-t{font-size:15px;font-weight:700;color:#fff;display:flex;align-items:center;gap:8px}
.card-sub{font-size:12px;color:#475569}
.tbl{width:100%;border-collapse:collapse}
.tbl th{text-align:left;font-size:10px;font-weight:700;color:#475569;text-transform:uppercase;letter-spacing:.07em;padding:10px 16px;border-bottom:1px solid ${B};white-space:nowrap}
.tbl td{padding:12px 16px;border-bottom:1px solid #080e18;font-size:13px;vertical-align:middle}
.tbl tr:last-child td{border-bottom:none}
.tbl tr.clickable{cursor:pointer}
.tbl tr.clickable:hover td{background:#0d1526}
.tbl tr.selected td{background:${T}0a;border-bottom-color:${T}22}
.stage-tag{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:700;padding:3px 9px;border-radius:20px;white-space:nowrap}
.code-tag{font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;color:${R};background:${R}15;border:1px solid ${R}30;padding:2px 7px;border-radius:4px}
.conf{display:flex;align-items:center;gap:6px}
.cbar{flex:1;height:4px;background:#1a2535;border-radius:2px;min-width:50px}
.cfill{height:100%;border-radius:2px}
.btn{font-size:12px;font-weight:700;padding:6px 13px;border-radius:7px;border:none;cursor:pointer;transition:opacity .15s;white-space:nowrap;display:inline-flex;align-items:center;gap:5px}
.btn:hover{opacity:.85}
.btn:disabled{opacity:.4;cursor:default}
.btn-t{background:${T};color:#000}
.btn-g{background:#1a2535;color:#94a3b8;border:1px solid ${B}}
.btn-r{background:${R};color:#fff}
.btn-a{background:${A};color:#000}
.btn-p{background:${P};color:#fff}
.detail-wrap{position:fixed;top:56px;right:0;bottom:0;width:560px;background:#0a1120;border-left:1px solid ${B};z-index:150;display:flex;flex-direction:column;transform:translateX(100%);transition:transform .25s ease}
.detail-wrap.open{transform:translateX(0)}
.detail-hd{padding:18px 20px;border-bottom:1px solid ${B};display:flex;align-items:flex-start;justify-content:space-between;flex-shrink:0}
.detail-title{font-size:15px;font-weight:700;color:#fff}
.detail-sub{font-size:11px;color:#475569;margin-top:3px;font-family:'JetBrains Mono',monospace}
.detail-close{background:#1a2535;border:1px solid ${B};color:#64748b;width:28px;height:28px;border-radius:7px;cursor:pointer;font-size:15px;flex-shrink:0;display:flex;align-items:center;justify-content:center}
.detail-tabs{display:flex;border-bottom:1px solid ${B};flex-shrink:0}
.dtab{flex:1;padding:10px;font-size:12px;font-weight:600;color:#475569;cursor:pointer;border:none;background:transparent;border-bottom:2px solid transparent;transition:all .12s}
.dtab.on{color:${T};border-bottom-color:${T}}
.detail-body{flex:1;overflow-y:auto;padding:20px}
.tl{display:flex;flex-direction:column}
.tl-item{display:flex;gap:14px;padding-bottom:0}
.tl-left{display:flex;flex-direction:column;align-items:center;min-width:32px}
.tl-dot{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;border:2px solid;flex-shrink:0}
.tl-line{width:2px;flex:1;min-height:20px}
.tl-content{padding-bottom:20px;flex:1}
.tl-label{font-size:13px;font-weight:700;color:#fff}
.tl-time{font-size:11px;color:#334155;margin-top:2px}
.pout{display:flex;flex-direction:column;gap:10px}
.prow{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-radius:8px;background:#0d1526;border:1px solid ${B}}
.prow.total{background:${G}0f;border-color:${G}33}
.prow.nexus{background:${T}0a;border-color:${T}22}
.prow.zero{background:${R}08;border-color:${R}22}
.prow-label{font-size:13px;color:#94a3b8}
.prow-val{font-size:15px;font-weight:800}
.prow.total .prow-val{color:${G}}
.prow.nexus .prow-val{color:${T}}
.prow.zero .prow-val{color:${R}}
.log-wrap{background:#060c15;border:1px solid ${B};border-radius:10px;padding:14px;font-family:'JetBrains Mono',monospace;font-size:11px;line-height:1.8;max-height:280px;overflow-y:auto}
.log-line{display:flex;gap:8px;align-items:flex-start}
.log-time{color:#334155;min-width:48px}
.log-msg{color:#64748b}
.log-msg.done{color:${G}}
.log-msg.active{color:${T};animation:blink .8s infinite}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.4}}
.appeal-txt{background:#060c15;border:1px solid ${B};border-radius:8px;padding:16px;font-family:'JetBrains Mono',monospace;font-size:11px;line-height:1.75;color:#cbd5e1;white-space:pre-wrap;word-break:break-word;max-height:420px;overflow-y:auto}
.acard{background:#0d1526;border:1px solid ${B};border-radius:9px;padding:14px;margin-bottom:10px}
.a-lbl{font-size:10px;color:#475569;text-transform:uppercase;letter-spacing:.07em;font-weight:700;margin-bottom:6px}
.a-val{font-size:13px;color:#e2e8f0;line-height:1.5}
.fgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.fg{display:flex;flex-direction:column;gap:5px}
.fg.full{grid-column:1/-1}
.fl{font-size:12px;color:#94a3b8;font-weight:500;display:flex;align-items:center;gap:5px}
.phi-tag{font-size:9px;background:${R}18;color:${R};border:1px solid ${R}33;padding:1px 5px;border-radius:3px;font-weight:700}
.fi{background:#0d1526;border:1px solid ${B};border-radius:8px;padding:9px 12px;color:#e2e8f0;font-size:13px;outline:none;width:100%;transition:border-color .15s}
.fi:focus{border-color:${T}}
.fi.phi{border-color:${R}44}
.audit-row{display:flex;align-items:center;gap:10px;font-size:12px;padding:9px 12px;border-radius:7px;background:#0d1526;margin-bottom:6px}
.at{color:#334155;font-family:monospace;white-space:nowrap;min-width:80px}
.aa{padding:2px 7px;border-radius:4px;font-size:10px;font-weight:700;min-width:160px;text-align:center}
.ad{color:#64748b;flex:1}
.bbar-wrap{display:flex;flex-direction:column;gap:8px}
.bbar-row{display:flex;align-items:center;gap:10px}
.bbar-label{font-size:12px;color:#94a3b8;min-width:140px}
.bbar-track{flex:1;height:6px;background:#1a2535;border-radius:3px}
.bbar-fill{height:100%;border-radius:3px;background:${T};transition:width .4s ease}
.bbar-val{font-size:12px;color:#64748b;min-width:60px;text-align:right}
.pill{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:600;padding:3px 9px;border-radius:4px}
.skel{background:linear-gradient(90deg,#1a2535 25%,#243044 50%,#1a2535 75%);background-size:200% 100%;animation:shim 1.4s infinite;border-radius:6px}
@keyframes shim{0%{background-position:200% 0}100%{background-position:-200% 0}}
.spin{display:inline-block;width:12px;height:12px;border:2px solid ${T}40;border-top-color:${T};border-radius:50%;animation:rot .7s linear infinite}
@keyframes rot{to{transform:rotate(360deg)}}
.toast-wrap{position:fixed;bottom:24px;right:24px;z-index:500;display:flex;flex-direction:column;gap:8px}
.toast{background:#1a2535;border:1px solid ${B};border-radius:10px;padding:11px 16px;font-size:13px;color:#e2e8f0;box-shadow:0 8px 32px #000a;animation:tup .2s ease}
.toast.ok{border-color:${G}44;color:${G}}
.toast.err{border-color:${R}44;color:${R}}
@keyframes tup{from{transform:translateY(12px);opacity:0}to{transform:translateY(0);opacity:1}}
`;

// ─── Payout calculator ────────────────────────────────────────────────────────
function calcPayout(amount: number, confidence: number | null) {
  const expectedRecovery = amount * (confidence || 0);
  const nexusFee         = expectedRecovery * NEXUS_FEE_RATE;
  const netPayout        = expectedRecovery - nexusFee;
  return { expectedRecovery, nexusFee, netPayout, nexusValue: netPayout };
}

const HOSPITAL_ID = 'FISHER-TITUS';

// ─── Main component ───────────────────────────────────────────────────────────
export default function ClaimsHubPage() {
  const [tab, setTab]           = useState<'recovery' | 'queue' | 'submit' | 'audit'>('recovery');
  const [claims, setClaims]     = useState<Claim[]>([]);
  const [stats, setStats]       = useState<HubStats | null>(null);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState<Claim | null>(null);
  const [detailTab, setDetailTab] = useState<'status' | 'analysis' | 'payout' | 'appeal'>('status');
  const [toasts, setToasts]     = useState<Array<{ id: number; msg: string; type: string }>>([]);

  // Analysis state
  const [analyzing, setAnalyzing]       = useState<Record<string, boolean>>({});
  const [logLines, setLogLines]         = useState<Array<{ t: string; msg: string; done: boolean }>>([]);
  const [analyzeResult, setAnalyzeResult] = useState<Record<string, AnalyzeResponse>>({});
  const logRef = useRef<HTMLDivElement>(null);

  // Submit form
  const [form, setForm] = useState({
    patientName:'Elena Vasquez', patientDOB:'1963-08-14', patientMRN:'MRN-554-9910',
    patientAddress:'7 Birchwood Lane, Huron OH 44839', memberId:'HUM-5549-9100-F',
    payer:'Humana', denialCode:'CO-50', denialReason:'Service not deemed medically necessary per plan criteria.',
    procedureCode:'93000', procedureName:'Electrocardiogram, routine ECG',
    diagnosisCode:'I10', diagnosisName:'Essential hypertension',
    claimAmount:'540.00', serviceDate:'2026-03-01',
    providerNPI:'1234567890', providerName:'Dr. Sarah Chen MD',
    hospitalId: HOSPITAL_ID, hospitalName:'Fisher-Titus Medical Center',
  });
  const [submitting, setSubmitting]   = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResponse | null>(null);

  // CSS injection
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = css;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  // Toast helper
  const toast = useCallback((msg: string, type = 'ok') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);

  // Load data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cr, sr, ar] = await Promise.all([
        fetch(`${BASE_URL}/api/claims/hub?hospitalId=${HOSPITAL_ID}&limit=50`).then(r => r.json()),
        fetch(`${BASE_URL}/api/claims/hub?hospitalId=${HOSPITAL_ID}&view=stats`).then(r => r.json()),
        fetch(`${BASE_URL}/api/claims/hub?hospitalId=${HOSPITAL_ID}&view=audit&limit=30`).then(r => r.json()),
      ]);
      const claimsList = (cr.claims || []) as Claim[];
      setClaims(claimsList);
      setStats(sr.stats || {});
      setAuditLog(ar.auditLog || []);
      if (selected) {
        const fresh = claimsList.find(c => c.claimId === selected.claimId);
        if (fresh) setSelected(fresh);
      }
    } finally {
      setLoading(false);
    }
  }, [selected]);

  useEffect(() => { loadData(); }, []); // eslint-disable-line

  // Auto-scroll log
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logLines]);

  // Validate claim (RECEIVED → VALIDATED)
  const handleValidate = async (claim: Claim) => {
    try {
      await fetch(`${BASE_URL}/api/claims/hub`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claimId: claim.claimId, hospitalId: HOSPITAL_ID, stage: 'VALIDATED' }),
      });
      toast('Claim validated → VALIDATED');
      await loadData();
    } catch { toast('Validation failed', 'err'); }
  };

  // Real-time analysis
  const handleAnalyze = async (claim: Claim) => {
    const cid = claim.claimId;
    setAnalyzing(p => ({ ...p, [cid]: true }));
    setLogLines([]);
    if (selected?.claimId === cid) setDetailTab('appeal');

    const steps  = LOG_STEPS(claim);
    const timers = steps.map(([ms, msg]) =>
      setTimeout(() => {
        const t = new Date().toTimeString().slice(0, 8);
        setLogLines(p => [...p, { t, msg, done: false }]);
      }, ms)
    );

    try {
      const res  = await fetch(`${BASE_URL}/api/claims/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ claimId: cid, hospitalId: HOSPITAL_ID }),
      });
      const data = await res.json() as AnalyzeResponse;

      timers.forEach(clearTimeout);
      const t = new Date().toTimeString().slice(0, 8);
      if (data.success) {
        setLogLines(p => [...p.map(l => ({ ...l, done: true })),
          { t, msg: '✓  Analysis complete — confidence ' + Math.round((data.confidence||0)*100) + '%', done: true }]);
        setAnalyzeResult(p => ({ ...p, [cid]: data }));
        toast('Analysis complete — ' + Math.round((data.confidence||0)*100) + '% confidence');
      } else {
        setLogLines(p => [...p, { t, msg: '✗  Error: ' + (data.error || 'unknown'), done: true }]);
        toast(data.error || 'Analysis failed', 'err');
      }
      await loadData();
    } catch {
      timers.forEach(clearTimeout);
      toast('Network error', 'err');
    } finally {
      setAnalyzing(p => ({ ...p, [cid]: false }));
    }
  };

  // Submit claim
  const handleSubmit = async () => {
    setSubmitting(true); setSubmitResult(null);
    try {
      const res  = await fetch(`${BASE_URL}/api/claims/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json() as SubmitResponse;
      setSubmitResult(data);
      if (data.success) {
        toast('Claim submitted — ' + data.claimId);
        await loadData();
      } else toast(data.error || 'Submission failed', 'err');
    } catch { toast('Submission failed', 'err'); }
    finally { setSubmitting(false); }
  };

  // Select claim → open detail panel
  const selectClaim = (c: Claim) => {
    setSelected(c);
    setDetailTab('status');
    setLogLines([]);
  };

  // Recovery projections
  const readyClaims  = claims.filter(c => c.stage === 'APPEAL_READY' || c.stage === 'SUBMITTED');
  const totalDenied  = claims.reduce((s, c) => s + (c.claimAmount || 0), 0);
  const projRecovery = readyClaims.reduce((s, c) => s + calcPayout(c.claimAmount, c.aiConfidence).expectedRecovery, 0);
  const projFee      = projRecovery * NEXUS_FEE_RATE;
  const projNet      = projRecovery - projFee;

  const stageCount: Partial<Record<Stage, number>> = {};
  for (const c of claims) stageCount[c.stage] = (stageCount[c.stage] || 0) + 1;

  // Get latest analysis for selected claim
  const liveResult   = selected ? analyzeResult[selected.claimId] : null;
  const appealLetter = liveResult?.appealLetter || selected?.appealLetter || null;
  const analysis     = liveResult?.analysisResult || selected?.analysisResult || null;
  const confidence   = liveResult?.confidence ?? selected?.aiConfidence ?? null;
  const routing      = liveResult?.routing || selected?.routing || null;

  // Action button per stage
  function ActionBtn({ claim, compact }: { claim: Claim; compact?: boolean }) {
    const cid  = claim.claimId;
    const busy = analyzing[cid];
    const sz   = compact ? { padding: '5px 10px', fontSize: 11 } : {};
    switch (claim.stage) {
      case 'RECEIVED':
        return <button className="btn btn-a" style={sz} onClick={e => { e.stopPropagation(); handleValidate(claim); }}>Validate</button>;
      case 'VALIDATED':
      case 'QUEUED':
        return (
          <button className="btn btn-t" style={sz} disabled={busy}
            onClick={e => { e.stopPropagation(); selectClaim(claim); handleAnalyze(claim); }}>
            {busy ? <><span className="spin" /> Analyzing…</> : '🤖 Analyze'}
          </button>
        );
      case 'ANALYZING':
        return <button className="btn btn-p" style={sz} disabled>🤖 In Progress…</button>;
      case 'APPEAL_READY':
        return <button className="btn btn-g" style={sz} onClick={e => { e.stopPropagation(); selectClaim(claim); setDetailTab('appeal'); }}>📄 View Appeal</button>;
      case 'SUBMITTED':
        return <button className="btn btn-g" style={sz} onClick={e => { e.stopPropagation(); selectClaim(claim); setDetailTab('payout'); }}>📤 Track</button>;
      case 'RESOLVED':
        return <button className="btn btn-g" style={sz} onClick={e => { e.stopPropagation(); selectClaim(claim); }}>🏁 Outcome</button>;
      default: return null;
    }
  }

  return (
    <div className="shell">
      {/* Top bar */}
      <div className="bar">
        <div style={{ display:'flex', alignItems:'center', gap:16 }}>
          <div className="logo"><span className="hex">⬡</span> NexusHealth <span className="badge">Claims Hub</span></div>
          <span style={{ color:'#334155', fontSize:13 }}>Fisher-Titus Medical Center</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:16, fontSize:12, color:'#475569' }}>
          <span style={{ color:G }}>● Live</span>
          <span>HIPAA Audit Active</span>
          <span>PHI Encrypted</span>
          <Link to="/v2" style={{ color:T, textDecoration:'none', fontWeight:600 }}>← Dashboard</Link>
        </div>
      </div>

      <div className="body">
        {/* Sidebar */}
        <div className="side">
          <div className="side-hd">Claims Hub</div>
          {([
            { id:'recovery', icon:'💰', label:'Recovery Dashboard' },
            { id:'queue',    icon:'📋', label:'Claims Queue', badge: claims.filter(c=>c.stage==='VALIDATED'||c.stage==='RECEIVED').length || null },
            { id:'submit',   icon:'📥', label:'Submit Claim' },
            { id:'audit',    icon:'📖', label:'Audit Log' },
          ] as Array<{ id: string; icon: string; label: string; badge?: number | null }>).map(n => (
            <button key={n.id} className={'nav' + (tab===n.id?' on':'')} onClick={() => setTab(n.id as typeof tab)}>
              {n.icon} {n.label}
              {n.badge ? <span className="nbadge">{n.badge}</span> : null}
            </button>
          ))}

          <div style={{ marginTop:'auto' }}>
            <div className="side-hd">Pipeline</div>
            {PIPELINE.map(s => (
              <div key={s} className="nav" style={{ cursor:'default', gap:6 }}>
                <span style={{ color:SC[s], fontSize:13 }}>{SI[s]}</span>
                <span style={{ fontSize:12, color:stageCount[s] ? '#e2e8f0' : '#334155' }}>{s.replace('_',' ')}</span>
                <span style={{ marginLeft:'auto', fontSize:13, fontWeight:800, color:SC[s] }}>{stageCount[s] || 0}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="main" style={{ paddingRight: selected ? 588 : 28 }}>

          {/* RECOVERY DASHBOARD */}
          {tab === 'recovery' && (
            <>
              <div className="ph">
                <div className="pt">Recovery Dashboard</div>
                <div className="ps">NexusHealth revenue recovery — provider payout projections · {claims.length} total claims</div>
              </div>

              <div className="kpi">
                <div className="kcard"><div className="kl">Total Denied</div><div className="kv r">${totalDenied.toFixed(2)}</div><div className="kd">{claims.length} claims</div></div>
                <div className="kcard"><div className="kl">Projected Recovery</div><div className="kv a">${projRecovery.toFixed(2)}</div><div className="kd">{readyClaims.length} appeal-ready claims</div></div>
                <div className="kcard"><div className="kl">NexusHealth Fee (3%)</div><div className="kv t">${projFee.toFixed(2)}</div><div className="kd">Success-fee model</div></div>
                <div className="kcard"><div className="kl">Net Provider Payout</div><div className="kv g">${projNet.toFixed(2)}</div><div className="kd">vs $0 without NexusHealth</div></div>
              </div>

              <div className="card">
                <div className="card-hd">
                  <div className="card-t">💰 Per-Claim Payout Breakdown</div>
                  <div className="card-sub">Click any row for full detail</div>
                </div>
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>Claim ID</th><th>Payer</th><th>Code</th>
                      <th>Original</th><th>Confidence</th><th>Exp. Recovery</th>
                      <th>NexusH Fee</th><th>Net Payout</th><th>Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={9} style={{ padding:24 }}><div className="skel" style={{ height:120 }} /></td></tr>
                    ) : claims.map(c => {
                      const p = calcPayout(c.claimAmount, c.aiConfidence);
                      const hasConf = c.aiConfidence != null;
                      return (
                        <tr key={c.claimId} className={'clickable' + (selected?.claimId===c.claimId?' selected':'')} onClick={() => selectClaim(c)}>
                          <td style={{ fontFamily:'monospace', fontSize:10, color:'#475569' }}>{c.claimId.slice(4,22)}…</td>
                          <td style={{ color:'#94a3b8', fontSize:12 }}>{c.payer}</td>
                          <td><span className="code-tag">{c.denialCode}</span></td>
                          <td style={{ fontWeight:700, color:'#e2e8f0' }}>${c.claimAmount?.toFixed(2)}</td>
                          <td>
                            {hasConf
                              ? <div className="conf"><div className="cbar"><div className="cfill" style={{ width:(c.aiConfidence!)*100+'%', background:(c.aiConfidence!)>=.8?G:A }} /></div><span style={{ fontSize:11, color:'#94a3b8' }}>{Math.round((c.aiConfidence!)*100)}%</span></div>
                              : <span style={{ color:'#334155', fontSize:11 }}>Pending</span>}
                          </td>
                          <td style={{ color:hasConf?A:'#334155', fontWeight:700 }}>{hasConf ? '$'+p.expectedRecovery.toFixed(2) : '—'}</td>
                          <td style={{ color:hasConf?T:'#334155' }}>{hasConf ? '$'+p.nexusFee.toFixed(2) : '—'}</td>
                          <td style={{ color:hasConf?G:'#334155', fontWeight:700 }}>{hasConf ? '$'+p.netPayout.toFixed(2) : '—'}</td>
                          <td><span className="stage-tag" style={{ background:SC[c.stage]+'18', color:SC[c.stage] }}>{SI[c.stage]} {c.stage.replace('_',' ')}</span></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {stats?.byCode && Object.keys(stats.byCode).length > 0 && (
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                  <div className="card">
                    <div className="card-hd"><div className="card-t">📊 By Denial Code</div></div>
                    <div style={{ padding:20 }}>
                      <div className="bbar-wrap">
                        {Object.entries(stats.byCode).sort((a,b)=>b[1]-a[1]).map(([code,n]) => (
                          <div key={code} className="bbar-row">
                            <span className="bbar-label"><span className="code-tag">{code}</span></span>
                            <div className="bbar-track"><div className="bbar-fill" style={{ width:Math.min(100, n/claims.length*100)+'%' }} /></div>
                            <span className="bbar-val">{n} claim{n!==1?'s':''}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="card">
                    <div className="card-hd"><div className="card-t">🏦 By Payer</div></div>
                    <div style={{ padding:20 }}>
                      <div className="bbar-wrap">
                        {Object.entries(stats.byPayer || {}).sort((a,b)=>b[1]-a[1]).map(([payer,n]) => (
                          <div key={payer} className="bbar-row">
                            <span className="bbar-label" style={{ fontSize:11, color:'#94a3b8', minWidth:140 }}>{payer}</span>
                            <div className="bbar-track"><div className="bbar-fill" style={{ width:Math.min(100,n/claims.length*100)+'%', background:A }} /></div>
                            <span className="bbar-val">{n}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* CLAIMS QUEUE */}
          {tab === 'queue' && (
            <>
              <div className="ph">
                <div className="pt">Claims Queue</div>
                <div className="ps">Click any row to open full detail · {claims.length} claims · All buttons active</div>
              </div>
              <div className="card">
                <div className="card-hd">
                  <div className="card-t">⚠️ All Claims</div>
                  <button className="btn btn-g" onClick={loadData}>↺ Refresh</button>
                </div>
                <table className="tbl">
                  <thead>
                    <tr><th>Claim ID</th><th>Procedure</th><th>Payer</th><th>Code</th><th>Amount</th><th>Stage</th><th>Confidence</th><th>Action</th></tr>
                  </thead>
                  <tbody>
                    {loading
                      ? <tr><td colSpan={8} style={{ padding:24 }}><div className="skel" style={{ height:160 }} /></td></tr>
                      : claims.map(c => (
                        <tr key={c.claimId} className={'clickable' + (selected?.claimId===c.claimId?' selected':'')} onClick={() => selectClaim(c)}>
                          <td style={{ fontFamily:'monospace', fontSize:10, color:'#475569' }}>{c.claimId.slice(4,22)}…</td>
                          <td style={{ fontSize:12 }}>
                            <div style={{ color:'#e2e8f0', fontWeight:600 }}>{c.procedureCode}</div>
                            <div style={{ color:'#475569', fontSize:11 }}>{c.procedureName?.slice(0,30)}{c.procedureName?.length>30?'…':''}</div>
                          </td>
                          <td style={{ color:'#94a3b8', fontSize:12 }}>{c.payer}</td>
                          <td><span className="code-tag">{c.denialCode}</span></td>
                          <td style={{ fontWeight:700, color:A }}>${c.claimAmount?.toFixed(2)}</td>
                          <td><span className="stage-tag" style={{ background:SC[c.stage]+'18', color:SC[c.stage] }}>{SI[c.stage]} {c.stage.replace('_',' ')}</span></td>
                          <td>
                            {c.aiConfidence != null
                              ? <div className="conf"><div className="cbar"><div className="cfill" style={{ width:c.aiConfidence*100+'%', background:c.aiConfidence>=.8?G:A }} /></div><span style={{ fontSize:11, color:'#94a3b8' }}>{Math.round(c.aiConfidence*100)}%</span></div>
                              : <span style={{ color:'#334155', fontSize:11 }}>Pending</span>}
                          </td>
                          <td onClick={e => e.stopPropagation()}><ActionBtn claim={c} compact /></td>
                        </tr>
                      ))
                    }
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* SUBMIT CLAIM */}
          {tab === 'submit' && (
            <>
              <div className="ph">
                <div className="pt">Submit New Claim</div>
                <div className="ps">POST /api/claims/submit · PHI encrypted before storage · audit logged</div>
              </div>
              <div className="card">
                <div className="card-hd">
                  <div className="card-t">📥 Claim Submission Form</div>
                  <div style={{ display:'flex', gap:8 }}>
                    <span className="pill" style={{ background:R+'15', color:R, border:'1px solid '+R+'33' }}>🔐 PHI encrypted</span>
                    <span className="pill" style={{ background:T+'15', color:T, border:'1px solid '+T+'33' }}>📋 HIPAA logged</span>
                  </div>
                </div>
                <div style={{ padding:24 }}>
                  <div className="fgrid">
                    {([
                      { k:'patientName',    l:'Patient Name',        phi:true  },
                      { k:'patientDOB',     l:'Date of Birth',       phi:true  },
                      { k:'patientMRN',     l:'Medical Record #',    phi:true  },
                      { k:'patientAddress', l:'Patient Address',     phi:true  },
                      { k:'memberId',       l:'Insurance Member ID', phi:true  },
                      { k:'serviceDate',    l:'Service Date',        phi:true  },
                      { k:'payer',          l:'Payer / Insurer',     phi:false },
                      { k:'denialCode',     l:'Denial Code',         phi:false },
                      { k:'procedureCode',  l:'CPT Code',            phi:false },
                      { k:'procedureName',  l:'Procedure Name',      phi:false },
                      { k:'diagnosisCode',  l:'ICD-10 Code',         phi:false },
                      { k:'diagnosisName',  l:'Diagnosis Name',      phi:false },
                      { k:'claimAmount',    l:'Claim Amount ($)',     phi:false },
                      { k:'providerNPI',    l:'Provider NPI',        phi:false },
                    ] as Array<{ k: keyof typeof form; l: string; phi: boolean }>).map(f => (
                      <div key={f.k} className="fg">
                        <label className="fl">{f.l}{f.phi && <span className="phi-tag">PHI</span>}</label>
                        <input className={'fi' + (f.phi?' phi':'')} value={form[f.k]||''} onChange={e => setForm(p => ({ ...p, [f.k]:e.target.value }))} />
                      </div>
                    ))}
                    <div className="fg full">
                      <label className="fl">Denial Reason</label>
                      <input className="fi" value={form.denialReason||''} onChange={e => setForm(p => ({ ...p, denialReason:e.target.value }))} />
                    </div>
                    <div className="fg full">
                      <button className="btn btn-t" style={{ width:'100%', padding:12, fontSize:14, justifyContent:'center' }} disabled={submitting} onClick={handleSubmit}>
                        {submitting ? <><span className="spin" /> Submitting…</> : '📥 Submit Claim → Claims Hub'}
                      </button>
                    </div>
                  </div>

                  {submitResult && (
                    <div style={{ marginTop:20, background:submitResult.success?G+'0f':R+'0f', border:'1px solid '+(submitResult.success?G+'33':R+'33'), borderRadius:10, padding:18 }}>
                      <div style={{ fontWeight:700, color:submitResult.success?G:R, marginBottom:10 }}>
                        {submitResult.success ? '✅ Received — ' + submitResult.claimId : '❌ ' + submitResult.error}
                      </div>
                      {submitResult.success && (
                        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, fontSize:12 }}>
                          {([
                            ['Stage', submitResult.stage, T],
                            ['PHI Encrypted', submitResult.phiEncrypted?.fieldsEncrypted?.length + ' fields', G],
                            ['Next Step', 'Click Analyze in Queue', A],
                            ['Audit ID', submitResult.auditId?.slice(0,20)+'…', '#64748b'],
                          ] as [string, string, string][]).map(([l, v, c]) => (
                            <div key={l} style={{ background:'#0d1526', borderRadius:7, padding:'8px 12px' }}>
                              <div style={{ color:'#475569', marginBottom:3, fontSize:11 }}>{l}</div>
                              <div style={{ color:c, fontWeight:600, fontSize:13, wordBreak:'break-all' }}>{v}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* AUDIT LOG */}
          {tab === 'audit' && (
            <>
              <div className="ph">
                <div className="pt">HIPAA Audit Log</div>
                <div className="ps">Every PHI access event · §164.312(b) · Append-only · 6-year retention</div>
              </div>
              <div className="card">
                <div className="card-hd">
                  <div className="card-t">📖 Access Events</div>
                  <button className="btn btn-g" onClick={loadData}>↺ Refresh</button>
                </div>
                <div style={{ padding:16 }}>
                  {auditLog.map((e, i) => {
                    const isPHI = e.action?.includes('PHI');
                    const isErr = e.action?.includes('FAIL') || e.action?.includes('UNAUTH');
                    const isOk  = e.action?.includes('COMPLETE') || e.action?.includes('SUBMITTED');
                    const bg    = isPHI?R+'18':isErr?R+'18':isOk?G+'18':T+'14';
                    const fc    = isPHI?R:isErr?R:isOk?G:T;
                    return (
                      <div key={i} className="audit-row">
                        <span className="at">{e.timestamp?.split('T')[1]?.slice(0,8)||'—'}</span>
                        <span className="aa" style={{ background:bg, color:fc }}>{e.action}</span>
                        <span style={{ color:T, fontSize:11, minWidth:140, fontFamily:'monospace' }}>{e.resource?.slice(0,22)||'—'}</span>
                        <span className="ad">{e.detail}</span>
                      </div>
                    );
                  })}
                  {auditLog.length === 0 && <div style={{ color:'#334155', padding:20, textAlign:'center' }}>No events yet</div>}
                </div>
              </div>
            </>
          )}

        </div>
      </div>

      {/* Detail panel */}
      <div className={'detail-wrap' + (selected?' open':'')}>
        {selected && (
          <>
            <div className="detail-hd">
              <div>
                <div className="detail-title">
                  <span className="stage-tag" style={{ background:SC[selected.stage]+'18', color:SC[selected.stage], marginRight:8 }}>{SI[selected.stage]} {selected.stage.replace('_',' ')}</span>
                  {selected.procedureName?.slice(0,28)}{selected.procedureName?.length>28?'…':''}
                </div>
                <div className="detail-sub">{selected.claimId}</div>
              </div>
              <button className="detail-close" onClick={() => setSelected(null)}>✕</button>
            </div>

            <div className="detail-tabs">
              {([
                { id:'status',   label:'Status' },
                { id:'analysis', label:'Analysis' },
                { id:'payout',   label:'Payout' },
                { id:'appeal',   label:'Appeal' + (appealLetter ? ' ✓' : '') },
              ] as Array<{ id: typeof detailTab; label: string }>).map(t => (
                <button key={t.id} className={'dtab' + (detailTab===t.id?' on':'')} onClick={() => setDetailTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>

            <div className="detail-body">

              {/* Status tab */}
              {detailTab === 'status' && (
                <>
                  <div className="acard" style={{ marginBottom:14 }}>
                    <div className="a-lbl">Claim Details</div>
                    {([
                      ['Procedure', selected.procedureCode + ' — ' + selected.procedureName],
                      ['Diagnosis', selected.diagnosisCode + ' — ' + selected.diagnosisName],
                      ['Payer', selected.payer],
                      ['Denial Code', selected.denialCode],
                      ['Denial Reason', selected.denialReason],
                      ['Amount', '$' + selected.claimAmount?.toFixed(2)],
                      ['Submitted', selected.submittedAt?.replace('T',' ').slice(0,16)],
                      ['Appeal Deadline', selected.appealDeadline || 'TBD'],
                    ] as [string, string][]).map(([l, v]) => (
                      <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:'1px solid #0a0f1a', fontSize:12 }}>
                        <span style={{ color:'#475569' }}>{l}</span>
                        <span style={{ color:'#e2e8f0', maxWidth:260, textAlign:'right' }}>{v}</span>
                      </div>
                    ))}
                  </div>

                  <div className="a-lbl" style={{ marginBottom:10 }}>Pipeline Timeline</div>
                  <div className="tl">
                    {PIPELINE.map((s, i) => {
                      const idx      = PIPELINE.indexOf(selected.stage);
                      const isDone   = i < idx;
                      const isCur    = i === idx;
                      const isFuture = i > idx;
                      const col      = isFuture ? '#1e2d3d' : SC[s];
                      return (
                        <div key={s} className="tl-item">
                          <div className="tl-left">
                            <div className="tl-dot" style={{ background:isFuture?'transparent':col+'22', borderColor:col, color:col, opacity:isFuture?.35:1 }}>
                              {isFuture ? '' : isDone ? '✓' : SI[s]}
                            </div>
                            {i < PIPELINE.length-1 && (
                              <div className="tl-line" style={{ background:isDone?col:'#1e2d3d' }} />
                            )}
                          </div>
                          <div className="tl-content">
                            <div className="tl-label" style={{ color:isFuture?'#334155':isCur?col:'#64748b', fontWeight:isCur?700:400 }}>
                              {s.replace('_',' ')}
                              {isCur && <span style={{ marginLeft:6, fontSize:11, color:col }}>← current</span>}
                            </div>
                            <div className="tl-time">
                              {isDone && s==='RECEIVED' ? selected.submittedAt?.replace('T',' ').slice(0,16) : ''}
                              {isCur ? selected.updatedAt?.replace('T',' ').slice(0,16) : ''}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ marginTop:16 }}>
                    <ActionBtn claim={selected} />
                  </div>
                </>
              )}

              {/* Analysis tab */}
              {detailTab === 'analysis' && (
                <>
                  {analysis ? (
                    <>
                      {([
                        { l:'Denial Category',    v: analysis.denialCategory?.replace(/_/g,' ').toUpperCase() },
                        { l:'Appealability',       v: analysis.appealability?.toUpperCase(), color: analysis.appealability?.includes('high')?G:A },
                        { l:'Primary Argument',    v: analysis.primaryArgument },
                        { l:'Clinical Validation', v: analysis.clinicalValidation?.note || (analysis.clinicalValidation?.valid ? '✓ CPT ↔ ICD-10 validated' : '⚠ Code mismatch detected') },
                        { l:'Est. Resolution',      v: (analysis.estimatedResolutionDays || '—') + ' days' },
                        { l:'Escalation Path',     v: analysis.escalationPath },
                      ] as Array<{ l: string; v?: string; color?: string }>).map(f => (
                        <div key={f.l} className="acard">
                          <div className="a-lbl">{f.l}</div>
                          <div className="a-val" style={f.color ? { color:f.color, fontWeight:700 } : {}}>{f.v || '—'}</div>
                        </div>
                      ))}
                      {(analysis.regulatoryCitations?.length ?? 0) > 0 && (
                        <div className="acard">
                          <div className="a-lbl">Regulatory Citations</div>
                          {analysis.regulatoryCitations!.map((c, i) => (
                            <div key={i} className="a-val" style={{ marginBottom:4 }}>• {c}</div>
                          ))}
                        </div>
                      )}
                      {(analysis.suggestedDocumentation?.length ?? 0) > 0 && (
                        <div className="acard">
                          <div className="a-lbl">Documentation Required</div>
                          {analysis.suggestedDocumentation!.map((d, i) => (
                            <div key={i} className="a-val" style={{ marginBottom:4 }}>• {d}</div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div style={{ textAlign:'center', padding:'40px 0', color:'#334155' }}>
                      <div style={{ fontSize:32, marginBottom:12 }}>🤖</div>
                      <div style={{ marginBottom:16, color:'#475569' }}>No analysis yet for this claim</div>
                      <ActionBtn claim={selected} />
                    </div>
                  )}
                </>
              )}

              {/* Payout tab */}
              {detailTab === 'payout' && (
                <>
                  <div className="acard" style={{ marginBottom:16 }}>
                    <div className="a-lbl">NexusHealth Recovery Model</div>
                    <div className="a-val" style={{ color:'#64748b', lineHeight:1.7 }}>
                      NexusHealth charges a <strong style={{ color:T }}>3% success fee</strong> on recovered claim value. You pay nothing if the appeal fails. Without NexusHealth, denied claims recover $0.
                    </div>
                  </div>

                  <div className="pout">
                    {(() => {
                      const p = calcPayout(selected.claimAmount, confidence);
                      return (
                        <>
                          <div className="prow">
                            <span className="prow-label">Original Denied Claim</span>
                            <span className="prow-val" style={{ color:'#e2e8f0' }}>${selected.claimAmount?.toFixed(2)}</span>
                          </div>
                          <div className="prow">
                            <span className="prow-label">AI Recovery Confidence</span>
                            <span className="prow-val" style={{ color: confidence == null ? '#334155' : confidence >= 0.8 ? G : A }}>
                              {confidence != null ? Math.round(confidence*100)+'%' : 'Pending analysis'}
                            </span>
                          </div>
                          <div className="prow">
                            <span className="prow-label">Expected Recovery</span>
                            <span className="prow-val" style={{ color:A }}>{confidence != null ? '$'+p.expectedRecovery.toFixed(2) : '—'}</span>
                          </div>
                          <div className="prow nexus">
                            <span className="prow-label">NexusHealth Fee (3%)</span>
                            <span className="prow-val">−{confidence != null ? '$'+p.nexusFee.toFixed(2) : '—'}</span>
                          </div>
                          <div className="prow total">
                            <span className="prow-label" style={{ fontWeight:700, color:'#e2e8f0' }}>Net Provider Payout</span>
                            <span className="prow-val">{confidence != null ? '$'+p.netPayout.toFixed(2) : 'Run analysis first'}</span>
                          </div>
                          <div className="prow zero">
                            <span className="prow-label">Without NexusHealth</span>
                            <span className="prow-val">$0.00</span>
                          </div>
                          {confidence != null && (
                            <div style={{ background:G+'0f', border:'1px solid '+G+'22', borderRadius:9, padding:14, fontSize:13, color:G }}>
                              <strong>NexusHealth value add: +${p.nexusValue.toFixed(2)}</strong>
                              <div style={{ color:'#64748b', fontSize:12, marginTop:4 }}>
                                {routing
                                  ? 'Submit via ' + (routing.payerPortal?.split('/')[2] || routing.payer) + ' · Deadline: ' + routing.appealDeadline + ' (' + routing.deadlineDays + ' days)'
                                  : 'Complete analysis to see submission routing'}
                              </div>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  {confidence == null && (
                    <div style={{ marginTop:16 }}>
                      <ActionBtn claim={selected} />
                    </div>
                  )}
                </>
              )}

              {/* Appeal tab */}
              {detailTab === 'appeal' && (
                <>
                  {(analyzing[selected.claimId] || logLines.length > 0) && (
                    <div className="acard" style={{ marginBottom:14 }}>
                      <div className="a-lbl">Real-Time Analysis Log</div>
                      <div className="log-wrap" ref={logRef}>
                        {logLines.map((l, i) => (
                          <div key={i} className="log-line">
                            <span className="log-time">{l.t}</span>
                            <span className={'log-msg' + (l.done?' done':'')}>
                              {i === logLines.length-1 && analyzing[selected.claimId]
                                ? <><span className="spin" style={{ marginRight:6 }} />{l.msg}</>
                                : l.msg}
                            </span>
                          </div>
                        ))}
                        {analyzing[selected.claimId] && logLines.length === 0 && (
                          <div className="log-line">
                            <span className="log-time">{new Date().toTimeString().slice(0,8)}</span>
                            <span className="log-msg active"><span className="spin" style={{ marginRight:6 }} />Starting analysis…</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {appealLetter ? (
                    <>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                        <div className="a-lbl" style={{ margin:0 }}>AI-Generated Appeal Letter</div>
                        <button className="btn btn-g" style={{ fontSize:11 }} onClick={() => navigator.clipboard?.writeText(appealLetter)}>Copy</button>
                      </div>
                      <div className="appeal-txt">{appealLetter}</div>
                      {routing && (
                        <>
                          <div style={{ marginTop:12, display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                            {([
                              ['Submit To', routing.payer, T],
                              ['Deadline', routing.appealDeadline, A],
                              ['Method', routing.electronic?'Online Portal':'Fax/Mail', '#94a3b8'],
                              ['Days Remaining', routing.deadlineDays + ' days', G],
                            ] as [string, string, string][]).map(([l,v,c]) => (
                              <div key={l} style={{ background:'#0d1526', borderRadius:7, padding:'8px 12px', border:'1px solid '+B }}>
                                <div style={{ fontSize:10, color:'#475569', marginBottom:3, textTransform:'uppercase', letterSpacing:'.06em' }}>{l}</div>
                                <div style={{ fontSize:13, fontWeight:700, color:c }}>{v}</div>
                              </div>
                            ))}
                          </div>
                          {(routing.submissionPackage?.length ?? 0) > 0 && (
                            <div style={{ marginTop:12, background:'#0d1526', border:'1px solid '+B, borderRadius:8, padding:'12px 14px' }}>
                              <div style={{ fontSize:10, color:'#475569', textTransform:'uppercase', letterSpacing:'.06em', fontWeight:700, marginBottom:8 }}>Submission Package</div>
                              {routing.submissionPackage!.map((doc, i) => (
                                <div key={i} style={{ display:'flex', alignItems:'center', gap:8, fontSize:12, color:'#94a3b8', padding:'4px 0', borderBottom: i < routing.submissionPackage!.length-1 ? '1px solid #080e18' : 'none' }}>
                                  <span style={{ color:G, fontWeight:700, fontSize:13 }}>✓</span> {doc}
                                </div>
                              ))}
                            </div>
                          )}
                          {routing.payerPortal && (
                            <div style={{ marginTop:10, background:T+'0a', border:'1px solid '+T+'22', borderRadius:8, padding:'10px 14px', fontSize:12, color:'#64748b' }}>
                              <span style={{ color:T, fontWeight:700 }}>Portal: </span>
                              <a href={routing.payerPortal} target="_blank" rel="noopener noreferrer" style={{ color:T, textDecoration:'none' }}>{routing.payerPortal}</a>
                            </div>
                          )}
                        </>
                      )}
                    </>
                  ) : (
                    <div style={{ textAlign:'center', padding:'40px 0', color:'#334155' }}>
                      {analyzing[selected.claimId]
                        ? <div style={{ color:T, fontSize:13 }}>Generating appeal letter…</div>
                        : (
                          <>
                            <div style={{ fontSize:32, marginBottom:12 }}>📄</div>
                            <div style={{ marginBottom:16, color:'#475569' }}>No appeal generated yet</div>
                            <ActionBtn claim={selected} />
                          </>
                        )}
                    </div>
                  )}
                </>
              )}

            </div>
          </>
        )}
      </div>

      {/* Toasts */}
      <div className="toast-wrap">
        {toasts.map(t => <div key={t.id} className={'toast '+t.type}>{t.msg}</div>)}
      </div>
    </div>
  );
}
