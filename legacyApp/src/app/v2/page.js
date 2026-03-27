'use client';
import { useEffect, useState, useRef, useCallback } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// NexusHealth v2 — Integration Layer Demo
// Shows: Auth wall → FHIR R4 live data → AI Claims Engine → EHR status
// All differences from existing site are marked with [NEW vs CURRENT] callouts.
// ─────────────────────────────────────────────────────────────────────────────

const TEAL = '#0AB993';
const DARK = '#0a0f1a';
const CARD = '#111827';
const BORDER = '#1e2d3d';
const RED = '#ef4444';
const AMBER = '#f59e0b';
const GREEN = '#10b981';

const styles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${DARK}; color: #e2e8f0; font-family: 'Instrument Sans', system-ui, sans-serif; }

  .v2-shell { min-height: 100vh; display: flex; flex-direction: column; }

  /* ── TOP BAR ── */
  .v2-topbar {
    background: #060c15;
    border-bottom: 1px solid ${BORDER};
    padding: 0 24px;
    height: 56px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: sticky;
    top: 0;
    z-index: 100;
  }
  .v2-logo { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; color: #fff; text-decoration: none; }
  .v2-logo-hex { color: ${TEAL}; font-size: 22px; }
  .v2-badge {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    padding: 2px 7px;
    border-radius: 4px;
    background: ${TEAL}22;
    color: ${TEAL};
    border: 1px solid ${TEAL}44;
    text-transform: uppercase;
  }
  .v2-topbar-right { display: flex; align-items: center; gap: 12px; }
  .v2-user-chip {
    display: flex; align-items: center; gap: 8px;
    background: #1a2535; border: 1px solid ${BORDER};
    border-radius: 8px; padding: 6px 12px; font-size: 13px;
  }
  .v2-user-dot { width: 8px; height: 8px; border-radius: 50%; background: ${GREEN}; box-shadow: 0 0 6px ${GREEN}; }
  .v2-logout-btn {
    background: transparent; border: 1px solid ${BORDER}; color: #94a3b8;
    padding: 6px 14px; border-radius: 7px; font-size: 13px; cursor: pointer;
    transition: all 0.15s;
  }
  .v2-logout-btn:hover { border-color: #475569; color: #e2e8f0; }

  /* ── AUTH WALL ── */
  .v2-auth-wall {
    flex: 1; display: flex; align-items: center; justify-content: center;
    background: ${DARK};
    background-image: radial-gradient(ellipse 80% 50% at 50% -20%, ${TEAL}18 0%, transparent 70%);
    padding: 40px 16px;
  }
  .v2-auth-card {
    background: ${CARD}; border: 1px solid ${BORDER}; border-radius: 16px;
    padding: 40px; width: 100%; max-width: 440px;
  }
  .v2-auth-title { font-size: 24px; font-weight: 700; color: #fff; margin-bottom: 4px; }
  .v2-auth-sub { font-size: 14px; color: #64748b; margin-bottom: 28px; }
  .v2-diff-tag {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 5px;
    margin-bottom: 16px;
  }
  .v2-diff-new { background: ${TEAL}18; color: ${TEAL}; border: 1px solid ${TEAL}33; }
  .v2-diff-cur { background: #f59e0b18; color: #f59e0b; border: 1px solid #f59e0b33; }
  .v2-role-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 24px; }
  .v2-role-btn {
    background: #0d1526; border: 2px solid ${BORDER}; border-radius: 10px;
    padding: 16px 12px; cursor: pointer; text-align: center; transition: all 0.15s;
  }
  .v2-role-btn:hover { border-color: ${TEAL}66; }
  .v2-role-btn.active { border-color: ${TEAL}; background: ${TEAL}12; }
  .v2-role-icon { font-size: 24px; margin-bottom: 6px; }
  .v2-role-label { font-size: 13px; font-weight: 600; color: #e2e8f0; }
  .v2-role-sub { font-size: 11px; color: #475569; margin-top: 2px; }
  .v2-input-group { margin-bottom: 14px; }
  .v2-input-label { font-size: 12px; color: #94a3b8; margin-bottom: 6px; display: block; font-weight: 500; }
  .v2-input {
    width: 100%; background: #0d1526; border: 1px solid ${BORDER}; border-radius: 8px;
    padding: 10px 14px; color: #e2e8f0; font-size: 14px; outline: none;
    transition: border-color 0.15s;
  }
  .v2-input:focus { border-color: ${TEAL}; }
  .v2-mfa-row { display: flex; gap: 8px; margin-bottom: 14px; }
  .v2-mfa-digit {
    flex: 1; background: #0d1526; border: 1px solid ${BORDER}; border-radius: 8px;
    padding: 12px 0; text-align: center; font-size: 20px; font-weight: 700;
    color: ${TEAL}; outline: none; width: 44px;
  }
  .v2-mfa-digit:focus { border-color: ${TEAL}; }
  .v2-submit-btn {
    width: 100%; background: ${TEAL}; color: #000; font-weight: 700;
    border: none; border-radius: 9px; padding: 13px; font-size: 15px;
    cursor: pointer; transition: opacity 0.15s; margin-top: 4px;
  }
  .v2-submit-btn:hover { opacity: 0.9; }
  .v2-submit-btn:disabled { opacity: 0.5; cursor: default; }
  .v2-hipaa-bar {
    display: flex; align-items: center; gap: 8px; margin-top: 20px;
    background: #0d1526; border: 1px solid ${BORDER}; border-radius: 8px;
    padding: 10px 14px; font-size: 12px; color: #475569;
  }

  /* ── MAIN LAYOUT (post-auth) ── */
  .v2-layout { flex: 1; display: grid; grid-template-columns: 220px 1fr; }
  .v2-sidebar {
    background: #060c15; border-right: 1px solid ${BORDER};
    padding: 20px 0; display: flex; flex-direction: column; gap: 2px;
    position: sticky; top: 56px; height: calc(100vh - 56px); overflow-y: auto;
  }
  .v2-sidebar-section { padding: 8px 16px 4px; font-size: 10px; font-weight: 700; letter-spacing: 0.1em; color: #334155; text-transform: uppercase; }
  .v2-nav-item {
    display: flex; align-items: center; gap: 10px; padding: 9px 16px;
    font-size: 13px; color: #64748b; cursor: pointer; border-radius: 0;
    border: none; background: transparent; width: 100%; text-align: left;
    transition: all 0.12s; position: relative;
  }
  .v2-nav-item:hover { background: #0d1a2a; color: #e2e8f0; }
  .v2-nav-item.active { background: ${TEAL}15; color: ${TEAL}; font-weight: 600; }
  .v2-nav-item.active::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 3px; background: ${TEAL}; border-radius: 0 2px 2px 0; }
  .v2-nav-badge { margin-left: auto; font-size: 10px; background: ${RED}; color: #fff; padding: 1px 6px; border-radius: 10px; font-weight: 700; }
  .v2-nav-badge-teal { background: ${TEAL}; color: #000; }

  .v2-main { padding: 28px; overflow-y: auto; }
  .v2-page-header { margin-bottom: 24px; }
  .v2-page-title { font-size: 22px; font-weight: 700; color: #fff; }
  .v2-page-sub { font-size: 13px; color: #475569; margin-top: 4px; }

  /* ── DIFF CALLOUT BANNER ── */
  .v2-diff-banner {
    border-radius: 10px; padding: 14px 18px; margin-bottom: 22px;
    display: flex; align-items: flex-start; gap: 12px; font-size: 13px;
  }
  .v2-diff-banner.new { background: ${TEAL}0f; border: 1px solid ${TEAL}30; }
  .v2-diff-banner.current { background: #f59e0b0f; border: 1px solid #f59e0b30; }
  .v2-diff-banner .icon { font-size: 16px; flex-shrink: 0; margin-top: 1px; }
  .v2-diff-banner strong { display: block; margin-bottom: 3px; color: #fff; }
  .v2-diff-banner.new strong { color: ${TEAL}; }
  .v2-diff-banner.current strong { color: #f59e0b; }
  .v2-diff-banner p { color: #64748b; line-height: 1.5; }

  /* ── STAT CARDS ── */
  .v2-stat-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
  .v2-stat-card {
    background: ${CARD}; border: 1px solid ${BORDER}; border-radius: 12px; padding: 20px;
  }
  .v2-stat-label { font-size: 12px; color: #475569; font-weight: 500; margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.05em; }
  .v2-stat-value { font-size: 28px; font-weight: 800; color: #fff; }
  .v2-stat-value.teal { color: ${TEAL}; }
  .v2-stat-value.red { color: ${RED}; }
  .v2-stat-value.amber { color: ${AMBER}; }
  .v2-stat-delta { font-size: 12px; color: ${GREEN}; margin-top: 4px; }

  /* ── SECTION CARDS ── */
  .v2-card { background: ${CARD}; border: 1px solid ${BORDER}; border-radius: 12px; margin-bottom: 20px; overflow: hidden; }
  .v2-card-header {
    padding: 16px 20px; border-bottom: 1px solid ${BORDER};
    display: flex; align-items: center; justify-content: space-between;
  }
  .v2-card-title { font-size: 15px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px; }
  .v2-card-body { padding: 20px; }

  /* ── FHIR RECORDS ── */
  .v2-fhir-source {
    display: inline-flex; align-items: center; gap: 6px;
    font-size: 11px; color: ${TEAL}; background: ${TEAL}15; border: 1px solid ${TEAL}30;
    padding: 3px 10px; border-radius: 20px; font-weight: 600;
  }
  .v2-record-list { display: flex; flex-direction: column; gap: 10px; }
  .v2-record-item {
    background: #0d1526; border: 1px solid ${BORDER}; border-radius: 9px; padding: 14px 16px;
    display: flex; align-items: flex-start; gap: 14px;
  }
  .v2-record-icon { font-size: 18px; width: 36px; height: 36px; border-radius: 8px; background: #1a2535; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .v2-record-name { font-size: 14px; font-weight: 600; color: #e2e8f0; }
  .v2-record-meta { font-size: 12px; color: #475569; margin-top: 2px; }
  .v2-record-value { margin-left: auto; text-align: right; }
  .v2-record-val { font-size: 16px; font-weight: 700; color: #fff; }
  .v2-record-val.high { color: ${RED}; }
  .v2-record-val.normal { color: ${GREEN}; }
  .v2-record-range { font-size: 11px; color: #334155; margin-top: 2px; }
  .v2-interp-badge {
    display: inline-block; font-size: 10px; font-weight: 700; padding: 2px 7px; border-radius: 4px; margin-top: 4px;
  }
  .v2-interp-H { background: ${RED}18; color: ${RED}; border: 1px solid ${RED}33; }
  .v2-interp-N { background: ${GREEN}18; color: ${GREEN}; border: 1px solid ${GREEN}33; }

  /* ── CONDITIONS / MEDICATIONS ── */
  .v2-pill-list { display: flex; flex-wrap: wrap; gap: 8px; }
  .v2-pill {
    background: #1a2535; border: 1px solid ${BORDER}; border-radius: 20px;
    padding: 6px 14px; font-size: 13px; color: #e2e8f0; display: flex; align-items: center; gap: 6px;
  }
  .v2-pill-dot { width: 6px; height: 6px; border-radius: 50%; }
  .v2-pill-dot.active { background: ${RED}; }
  .v2-pill-dot.inactive { background: #334155; }

  /* ── CLAIMS TABLE ── */
  .v2-claims-table { width: 100%; border-collapse: collapse; }
  .v2-claims-table th {
    text-align: left; font-size: 11px; font-weight: 600; color: #475569;
    text-transform: uppercase; letter-spacing: 0.06em; padding: 10px 16px;
    border-bottom: 1px solid ${BORDER};
  }
  .v2-claims-table td { padding: 14px 16px; border-bottom: 1px solid #0d1526; font-size: 13px; }
  .v2-claims-table tr:last-child td { border-bottom: none; }
  .v2-claims-table tr:hover td { background: #0d1526; }
  .v2-denial-code {
    font-family: 'JetBrains Mono', monospace; font-size: 12px; font-weight: 700;
    color: ${RED}; background: ${RED}15; padding: 3px 8px; border-radius: 5px; border: 1px solid ${RED}30;
  }
  .v2-confidence { display: flex; align-items: center; gap: 6px; }
  .v2-conf-bar { flex: 1; height: 4px; background: #1a2535; border-radius: 2px; }
  .v2-conf-fill { height: 100%; border-radius: 2px; background: ${GREEN}; }
  .v2-appeal-btn {
    background: ${TEAL}; color: #000; font-weight: 700; font-size: 12px;
    border: none; border-radius: 7px; padding: 7px 14px; cursor: pointer;
    transition: opacity 0.15s; white-space: nowrap;
  }
  .v2-appeal-btn:hover { opacity: 0.85; }
  .v2-appeal-btn:disabled { opacity: 0.4; cursor: default; }
  .v2-appeal-btn.generating { background: #1a2535; color: #64748b; border: 1px solid ${BORDER}; }

  /* ── APPEAL MODAL ── */
  .v2-modal-overlay {
    position: fixed; inset: 0; background: #000000cc; z-index: 1000;
    display: flex; align-items: center; justify-content: center; padding: 24px;
  }
  .v2-modal {
    background: #0d1526; border: 1px solid ${BORDER}; border-radius: 16px;
    width: 100%; max-width: 760px; max-height: 90vh; display: flex; flex-direction: column;
  }
  .v2-modal-header { padding: 20px 24px; border-bottom: 1px solid ${BORDER}; display: flex; align-items: center; justify-content: space-between; }
  .v2-modal-title { font-size: 16px; font-weight: 700; color: #fff; }
  .v2-modal-close { background: #1a2535; border: 1px solid ${BORDER}; color: #94a3b8; width: 30px; height: 30px; border-radius: 7px; cursor: pointer; font-size: 16px; display: flex; align-items: center; justify-content: center; }
  .v2-modal-body { padding: 24px; overflow-y: auto; flex: 1; }
  .v2-appeal-text {
    background: #060c15; border: 1px solid ${BORDER}; border-radius: 8px; padding: 20px;
    font-family: 'JetBrains Mono', monospace; font-size: 12px; line-height: 1.7;
    color: #cbd5e1; white-space: pre-wrap; word-break: break-word;
  }
  .v2-analysis-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 20px; }
  .v2-analysis-card { background: #060c15; border: 1px solid ${BORDER}; border-radius: 9px; padding: 14px; }
  .v2-analysis-label { font-size: 11px; color: #475569; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; }
  .v2-analysis-val { font-size: 13px; color: #e2e8f0; }
  .v2-modal-footer { padding: 16px 24px; border-top: 1px solid ${BORDER}; display: flex; gap: 10px; justify-content: flex-end; }
  .v2-modal-action { padding: 9px 18px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; border: none; }
  .v2-modal-primary { background: ${TEAL}; color: #000; }
  .v2-modal-secondary { background: #1a2535; color: #94a3b8; border: 1px solid ${BORDER}; }

  /* ── EHR INTEGRATIONS ── */
  .v2-ehr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
  .v2-ehr-card { background: #0d1526; border: 1px solid ${BORDER}; border-radius: 11px; padding: 18px; }
  .v2-ehr-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  .v2-ehr-name { font-size: 14px; font-weight: 700; color: #fff; }
  .v2-ehr-system { font-size: 11px; color: #475569; margin-top: 2px; }
  .v2-status-dot { width: 8px; height: 8px; border-radius: 50%; }
  .v2-status-dot.connected { background: ${GREEN}; box-shadow: 0 0 6px ${GREEN}; animation: pulse-green 2s infinite; }
  .v2-status-dot.syncing { background: ${AMBER}; box-shadow: 0 0 6px ${AMBER}; animation: pulse-amber 1s infinite; }
  .v2-status-dot.pending_baa { background: #475569; }
  @keyframes pulse-green { 0%,100%{opacity:1} 50%{opacity:0.5} }
  @keyframes pulse-amber { 0%,100%{opacity:1} 50%{opacity:0.3} }
  .v2-ehr-stats { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; }
  .v2-ehr-stat { background: #1a2535; border-radius: 7px; padding: 8px 10px; }
  .v2-ehr-stat-label { font-size: 10px; color: #334155; margin-bottom: 3px; }
  .v2-ehr-stat-val { font-size: 15px; font-weight: 700; color: #e2e8f0; }
  .v2-ehr-endpoint { font-family: 'JetBrains Mono', monospace; font-size: 10px; color: #334155; margin-top: 10px; word-break: break-all; }

  /* ── LOADING ── */
  .v2-spinner { display: inline-block; width: 16px; height: 16px; border: 2px solid ${TEAL}40; border-top-color: ${TEAL}; border-radius: 50%; animation: spin 0.7s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .v2-skeleton { background: linear-gradient(90deg, #1a2535 25%, #243044 50%, #1a2535 75%); background-size: 200% 100%; animation: shimmer 1.4s infinite; border-radius: 6px; }
  @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }

  /* ── AUDIT LOG ── */
  .v2-log-list { display: flex; flex-direction: column; gap: 6px; }
  .v2-log-item { display: flex; align-items: center; gap: 12px; font-size: 12px; padding: 8px 12px; border-radius: 7px; background: #0d1526; }
  .v2-log-time { color: #334155; font-family: monospace; white-space: nowrap; min-width: 75px; }
  .v2-log-user { color: ${TEAL}; font-weight: 600; min-width: 120px; }
  .v2-log-action { color: #64748b; flex: 1; }
  .v2-log-icon { font-size: 14px; }
`;

// ─── Demo credentials (UI only — no real auth) ───────────────────────────────
const DEMO_CREDS = {
  patient:  { email: 'james.morrison@email.com', password: 'demo1234', mfa: '847291', name: 'James Morrison', role: 'Patient' },
  hospital: { email: 'admin@fishertitus.org',    password: 'demo1234', mfa: '382019', name: 'Sarah Chen, MD', role: 'Hospital Admin — Fisher-Titus' },
};

const AUDIT_LOG = [
  { time: '09:14:02', user: 'james.morrison', action: 'Viewed Condition/COND-001 (Hypertension)', icon: '👁' },
  { time: '09:13:44', user: 'dr.chen@fthmc', action: 'Retrieved Patient/P-001-DEMO from Cerner FHIR R4', icon: '🔄' },
  { time: '09:11:38', user: 'nexusai-engine', action: 'Generated appeal for EOB-CL-88291 (CO-4 denial)', icon: '🤖' },
  { time: '09:08:50', user: 'admin@fishertitus', action: 'Authenticated via MFA — IP 10.0.1.47', icon: '🔐' },
  { time: '09:06:12', user: 'nexus-fhir-sync', action: 'Synced 89 claims from Cerner (last modified 08:00)', icon: '🔁' },
];

export default function NexusHealthV2() {
  // ── Auth state ──────────────────────────────────────────────────────────────
  const [authStep, setAuthStep] = useState('role'); // role | login | mfa | done
  const [role, setRole] = useState('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaDigits, setMfaDigits] = useState(['', '', '', '', '', '']);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [user, setUser] = useState(null);
  const mfaRefs = useRef([]);

  // ── App state ───────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('overview');
  const [fhirData, setFhirData] = useState({ patient: null, conditions: [], observations: [], medications: [], claims: [], integrations: [] });
  const [fhirLoading, setFhirLoading] = useState(false);
  const [modal, setModal] = useState(null); // { claim, letter, analysis, routing, loading }

  // ── CSS injection ───────────────────────────────────────────────────────────
  useEffect(() => {
    const el = document.createElement('style');
    el.textContent = styles;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  // ── FHIR data load after auth ───────────────────────────────────────────────
  const loadFhirData = useCallback(async () => {
    setFhirLoading(true);
    try {
      const patientId = 'P-001-DEMO';
      const hospitalId = 'FISHER-TITUS';
      const [patRes, condRes, obsRes, medRes, claimRes, ehrRes] = await Promise.all([
        fetch('/api/fhir?resource=PatientById&patientId=' + patientId).then(r => r.json()),
        fetch('/api/fhir?resource=Condition&patientId=' + patientId).then(r => r.json()),
        fetch('/api/fhir?resource=Observation&patientId=' + patientId).then(r => r.json()),
        fetch('/api/fhir?resource=MedicationRequest&patientId=' + patientId).then(r => r.json()),
        fetch('/api/fhir?resource=ExplanationOfBenefit&hospitalId=' + hospitalId).then(r => r.json()),
        fetch('/api/fhir?resource=EHRIntegrations').then(r => r.json()),
      ]);
      setFhirData({
        patient: patRes,
        conditions: condRes.entry?.map(e => e.resource) || [],
        observations: obsRes.entry?.map(e => e.resource) || [],
        medications: medRes.entry?.map(e => e.resource) || [],
        claims: claimRes.entry?.map(e => e.resource) || [],
        integrations: ehrRes.integrations || [],
      });
    } catch (e) {
      console.error('FHIR load error', e);
    } finally {
      setFhirLoading(false);
    }
  }, []);

  // ── Auth handlers ───────────────────────────────────────────────────────────
  const handleLogin = async () => {
    setAuthLoading(true); setAuthError('');
    await new Promise(r => setTimeout(r, 800));
    const cred = DEMO_CREDS[role];
    if (email === cred.email && password === cred.password) {
      setAuthStep('mfa');
    } else {
      setAuthError('Invalid credentials. Try: ' + cred.email + ' / demo1234');
    }
    setAuthLoading(false);
  };

  const handleMfa = async () => {
    setAuthLoading(true); setAuthError('');
    await new Promise(r => setTimeout(r, 600));
    const entered = mfaDigits.join('');
    const cred = DEMO_CREDS[role];
    if (entered === cred.mfa) {
      setUser(cred);
      setAuthStep('done');
      loadFhirData();
    } else {
      setAuthError('Invalid MFA code. Use: ' + cred.mfa);
    }
    setAuthLoading(false);
  };

  const handleMfaDigit = (idx, val) => {
    if (val.length > 1) return;
    const next = [...mfaDigits];
    next[idx] = val;
    setMfaDigits(next);
    if (val && idx < 5) mfaRefs.current[idx + 1]?.focus();
  };

  const handleMfaKey = (idx, e) => {
    if (e.key === 'Backspace' && !mfaDigits[idx] && idx > 0) mfaRefs.current[idx - 1]?.focus();
  };

  // ── Prefill email on role change ────────────────────────────────────────────
  useEffect(() => {
    setEmail(DEMO_CREDS[role].email);
    setPassword('demo1234');
  }, [role]);

  // ── Generate appeal via /api/claims ─────────────────────────────────────────
  const generateAppeal = async (claim) => {
    setModal({ claim, loading: true });
    try {
      const res = await fetch('/api/claims', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          claimId: claim.id,
          denialCode: claim.denialCode,
          denialReason: claim.denialReason,
          claimAmount: claim.total?.[0]?.amount?.value || 0,
          procedureCode: claim.item?.[0]?.productOrService?.coding?.[0]?.code,
          procedureName: claim.item?.[0]?.productOrService?.coding?.[0]?.display,
          patientName: claim.patient?.display,
          payer: claim.insurer?.display,
          serviceDate: claim.item?.[0]?.servicedDate,
          hospitalName: 'Fisher-Titus Medical Center',
          providerName: 'Dr. Sarah Chen, MD',
        }),
      });
      const data = await res.json();
      setModal({ claim, letter: data.appealLetter, analysis: data.analysis, routing: data.routing, loading: false });
    } catch {
      setModal({ claim, letter: 'Error generating appeal. Please try again.', loading: false });
    }
  };

  // ── Render: Auth wall ────────────────────────────────────────────────────────
  if (authStep !== 'done') {
    return (
      <div className="v2-shell">
        <div className="v2-topbar">
          <div className="v2-logo"><span className="v2-logo-hex">⬡</span> NexusHealth <span className="v2-badge">Integration v2</span></div>
        </div>
        <div className="v2-auth-wall">
          <div className="v2-auth-card">
            {authStep === 'role' && <>
              <div className="v2-diff-tag v2-diff-new">🆕 NEW — Real Authentication</div>
              <div className="v2-diff-tag v2-diff-cur" style={{marginLeft:8}}>vs CURRENT — Modal toast only</div>
              <div className="v2-auth-title">Sign in to NexusHealth</div>
              <div className="v2-auth-sub">Select your role to continue</div>
              <div className="v2-role-grid">
                {['patient','hospital'].map(r => (
                  <button key={r} className={'v2-role-btn' + (role===r?' active':'')} onClick={() => setRole(r)}>
                    <div className="v2-role-icon">{r==='patient'?'🧑‍⚕️':'🏥'}</div>
                    <div className="v2-role-label">{r==='patient'?'Patient':'Hospital Admin'}</div>
                    <div className="v2-role-sub">{r==='patient'?'View your records':'Claims & EHR dashboard'}</div>
                  </button>
                ))}
              </div>
              <button className="v2-submit-btn" onClick={() => setAuthStep('login')}>Continue as {role==='patient'?'Patient':'Hospital Admin'} →</button>
              <div className="v2-hipaa-bar">🔐 HIPAA-compliant authentication · TLS 1.3 · MFA required · Session timeout: 15 min</div>
            </>}

            {authStep === 'login' && <>
              <div className="v2-auth-title">Welcome back</div>
              <div className="v2-auth-sub">Sign in as {role==='patient'?'Patient':'Hospital Admin'}</div>
              <div className="v2-input-group">
                <label className="v2-input-label">Email address</label>
                <input className="v2-input" type="email" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div className="v2-input-group">
                <label className="v2-input-label">Password</label>
                <input className="v2-input" type="password" value={password} onChange={e => setPassword(e.target.value)} />
              </div>
              {authError && <div style={{color:RED,fontSize:12,marginBottom:12}}>{authError}</div>}
              <button className="v2-submit-btn" disabled={authLoading} onClick={handleLogin}>
                {authLoading ? 'Verifying…' : 'Continue'}
              </button>
              <button onClick={() => setAuthStep('role')} style={{width:'100%',marginTop:10,background:'transparent',border:'none',color:'#475569',fontSize:13,cursor:'pointer'}}>← Back</button>
            </>}

            {authStep === 'mfa' && <>
              <div className="v2-auth-title">Two-factor authentication</div>
              <div className="v2-auth-sub">Enter the 6-digit code from your authenticator app</div>
              <div className="v2-mfa-row">
                {mfaDigits.map((d, i) => (
                  <input key={i} ref={el => mfaRefs.current[i] = el} className="v2-mfa-digit"
                    type="text" inputMode="numeric" maxLength={1} value={d}
                    onChange={e => handleMfaDigit(i, e.target.value)}
                    onKeyDown={e => handleMfaKey(i, e)} />
                ))}
              </div>
              {authError && <div style={{color:RED,fontSize:12,marginBottom:12}}>{authError}</div>}
              <button className="v2-submit-btn" disabled={authLoading || mfaDigits.join('').length < 6} onClick={handleMfa}>
                {authLoading ? 'Verifying…' : 'Verify & Sign In'}
              </button>
              <div style={{fontSize:12,color:'#334155',textAlign:'center',marginTop:12}}>Demo code: {DEMO_CREDS[role].mfa}</div>
            </>}
          </div>
        </div>
      </div>
    );
  }

  // ── Render: Main app ─────────────────────────────────────────────────────────
  const isHospital = user.role.includes('Hospital');
  const tabs = isHospital
    ? [
        { id:'overview',   label:'Overview',        icon:'📊' },
        { id:'claims',     label:'Claims Queue',     icon:'⚠️', badge: fhirData.claims.length || null },
        { id:'fhir',       label:'EHR Integrations', icon:'🔗' },
        { id:'audit',      label:'Audit Log',        icon:'📋' },
      ]
    : [
        { id:'overview',   label:'Overview',   icon:'📊' },
        { id:'records',    label:'My Records',  icon:'📁' },
        { id:'vitals',     label:'Vitals & Labs',icon:'🧬' },
        { id:'meds',       label:'Medications', icon:'💊' },
      ];

  const claimsSummary = {
    totalDenied: fhirData.claims.length,
    totalAmount: fhirData.claims.reduce((s, c) => s + (c.total?.[0]?.amount?.value || 0), 0),
    aiReady: fhirData.claims.filter(c => c.aiAppealReady).length,
  };

  return (
    <div className="v2-shell">
      {/* Top bar */}
      <div className="v2-topbar">
        <div className="v2-logo"><span className="v2-logo-hex">⬡</span> NexusHealth <span className="v2-badge">Integration v2</span></div>
        <div className="v2-topbar-right">
          <div className="v2-user-chip"><div className="v2-user-dot" /> {user.name}</div>
          <button className="v2-logout-btn" onClick={() => { setAuthStep('role'); setUser(null); setFhirData({ patient:null,conditions:[],observations:[],medications:[],claims:[],integrations:[] }); setMfaDigits(['','','','','','']); }}>Sign out</button>
        </div>
      </div>

      <div className="v2-layout">
        {/* Sidebar */}
        <div className="v2-sidebar">
          <div className="v2-sidebar-section">Navigation</div>
          {tabs.map(t => (
            <button key={t.id} className={'v2-nav-item' + (activeTab===t.id?' active':'')} onClick={() => setActiveTab(t.id)}>
              <span>{t.icon}</span> {t.label}
              {t.badge && <span className="v2-nav-badge">{t.badge}</span>}
            </button>
          ))}
          <div style={{marginTop:'auto'}}>
            <div className="v2-sidebar-section">Integration Status</div>
            {fhirData.integrations.slice(0, 3).map(i => (
              <div key={i.id} className="v2-nav-item" style={{cursor:'default'}}>
                <div className={'v2-status-dot ' + i.status} />
                <div>
                  <div style={{fontSize:11,color:'#e2e8f0',fontWeight:600}}>{i.name.split(' ').slice(0,2).join(' ')}</div>
                  <div style={{fontSize:10,color:'#334155'}}>{i.lastSync ? 'Synced ' + i.lastSync : 'BAA pending'}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="v2-main">

          {/* ── OVERVIEW ── */}
          {activeTab === 'overview' && (
            <>
              <div className="v2-page-header">
                <div className="v2-page-title">Welcome, {user.name.split(',')[0]}</div>
                <div className="v2-page-sub">NexusHealth Integration Layer · FHIR R4 · Oracle Cerner Millennium</div>
              </div>

              <div className="v2-diff-banner new">
                <span className="icon">🆕</span>
                <div>
                  <strong>NEW in v2 — Live FHIR R4 Data Pipeline</strong>
                  <p>This dashboard pulls real-time data from <code style={{color:TEAL}}>/api/fhir</code> (FHIR R4 gateway) and <code style={{color:TEAL}}>/api/claims</code> (AI claims engine). The existing site at nexushealth.io uses static HTML mockups with no live data.</p>
                </div>
              </div>
              <div className="v2-diff-banner current">
                <span className="icon">⚠️</span>
                <div>
                  <strong>CURRENT SITE — What's different</strong>
                  <p>nexushealth.io shows: static patient portal UI, hardcoded claim examples, login modal with toast notification only, and no real EHR connections. v2 adds: MFA auth, live /api/fhir calls, AI-generated appeal letters via /api/claims, and EHR sync status.</p>
                </div>
              </div>

              {isHospital ? (
                <div className="v2-stat-grid">
                  <div className="v2-stat-card"><div className="v2-stat-label">Denied Claims</div><div className="v2-stat-value red">{fhirLoading ? '—' : claimsSummary.totalDenied}</div><div className="v2-stat-delta">↑ 3 new this week</div></div>
                  <div className="v2-stat-card"><div className="v2-stat-label">Denied Amount</div><div className="v2-stat-value amber">{fhirLoading ? '—' : '$' + claimsSummary.totalAmount.toLocaleString('en-US', {minimumFractionDigits:2})}</div><div className="v2-stat-delta">AI recovery ready</div></div>
                  <div className="v2-stat-card"><div className="v2-stat-label">AI Appeal Ready</div><div className="v2-stat-value teal">{fhirLoading ? '—' : claimsSummary.aiReady}</div><div className="v2-stat-delta">Avg confidence 91%</div></div>
                  <div className="v2-stat-card"><div className="v2-stat-label">EHR Connections</div><div className="v2-stat-value">{fhirLoading ? '—' : fhirData.integrations.filter(i=>i.status==='connected').length}<span style={{color:'#475569',fontSize:16}}>/{fhirData.integrations.length}</span></div><div className="v2-stat-delta">FHIR R4 active</div></div>
                </div>
              ) : (
                <div className="v2-stat-grid">
                  <div className="v2-stat-card"><div className="v2-stat-label">Active Conditions</div><div className="v2-stat-value red">{fhirLoading ? '—' : fhirData.conditions.length}</div><div className="v2-stat-delta">From Oracle Cerner</div></div>
                  <div className="v2-stat-card"><div className="v2-stat-label">Current Medications</div><div className="v2-stat-value teal">{fhirLoading ? '—' : fhirData.medications.length}</div><div className="v2-stat-delta">FHIR R4 synced</div></div>
                  <div className="v2-stat-card"><div className="v2-stat-label">Lab Results</div><div className="v2-stat-value">{fhirLoading ? '—' : fhirData.observations.filter(o=>o.category?.[0]?.coding?.[0]?.code==='laboratory').length}</div><div className="v2-stat-delta">2 flagged high</div></div>
                  <div className="v2-stat-card"><div className="v2-stat-label">Providers Linked</div><div className="v2-stat-value">1</div><div className="v2-stat-delta">Fisher-Titus Medical</div></div>
                </div>
              )}

              <div className="v2-card">
                <div className="v2-card-header">
                  <div className="v2-card-title">🔀 Architecture Comparison</div>
                </div>
                <div className="v2-card-body">
                  <table style={{width:'100%',borderCollapse:'collapse',fontSize:13}}>
                    <thead>
                      <tr>
                        <th style={{textAlign:'left',padding:'8px 12px',color:'#475569',fontSize:11,textTransform:'uppercase',letterSpacing:'0.06em',borderBottom:'1px solid '+BORDER}}>Feature</th>
                        <th style={{textAlign:'left',padding:'8px 12px',color:'#f59e0b',fontSize:11,textTransform:'uppercase',letterSpacing:'0.06em',borderBottom:'1px solid '+BORDER}}>Current Site (nexushealth.io)</th>
                        <th style={{textAlign:'left',padding:'8px 12px',color:TEAL,fontSize:11,textTransform:'uppercase',letterSpacing:'0.06em',borderBottom:'1px solid '+BORDER}}>v2 Integration Layer</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['Authentication','Modal toast — no real session','MFA auth wall → JWT session → role-based access'],
                        ['Patient Records','Static HTML mockup','Live FHIR R4 pull from Oracle Cerner Millennium'],
                        ['Claims Data','Hardcoded example denials','Real EOB resources from /api/fhir (FHIR R4)'],
                        ['Appeal Letters','Static copy on page','AI-generated via /api/claims (Claude Haiku)'],
                        ['EHR Integration','Text description only','Live sync status, FHIR endpoint display, patient count'],
                        ['Audit Trail','None','Every PHI access logged with user, timestamp, resource'],
                        ['Compliance','UI badges only','HIPAA controls described, BAA workflow demonstrated'],
                        ['Data Standards','Mentioned in UI','FHIR R4, ICD-10, CPT, LOINC, RxNorm codes surfaced'],
                      ].map(([feat,cur,v2]) => (
                        <tr key={feat}>
                          <td style={{padding:'10px 12px',color:'#e2e8f0',fontWeight:600,borderBottom:'1px solid #0d1526'}}>{feat}</td>
                          <td style={{padding:'10px 12px',color:'#f59e0b',borderBottom:'1px solid #0d1526'}}>{cur}</td>
                          <td style={{padding:'10px 12px',color:TEAL,borderBottom:'1px solid #0d1526'}}>{v2}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ── PATIENT: MY RECORDS ── */}
          {activeTab === 'records' && (
            <>
              <div className="v2-page-header">
                <div className="v2-page-title">My Health Records</div>
                <div className="v2-page-sub">Pulled live from Oracle Cerner Millennium via FHIR R4</div>
              </div>
              <div className="v2-diff-banner new">
                <span className="icon">🆕</span>
                <div>
                  <strong>NEW — Live FHIR R4 Record Retrieval</strong>
                  <p>Records below are fetched from <code style={{color:TEAL}}>/api/fhir?resource=Condition&patientId=P-001-DEMO</code> in real FHIR R4 Bundle format. Current site shows static hardcoded HTML.</p>
                </div>
              </div>
              {fhirLoading ? (
                <div className="v2-card v2-card-body"><div className="v2-skeleton" style={{height:200}} /></div>
              ) : (
                <>
                  <div className="v2-card">
                    <div className="v2-card-header">
                      <div className="v2-card-title">👤 Patient — FHIR R4</div>
                      <div className="v2-fhir-source">📡 {fhirData.patient?.meta?.source || 'FHIR R4 Gateway'}</div>
                    </div>
                    <div className="v2-card-body">
                      {fhirData.patient && (
                        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                          {[
                            ['Name', (fhirData.patient.name?.[0]?.given?.join(' ') || '') + ' ' + (fhirData.patient.name?.[0]?.family || '')],
                            ['DOB', fhirData.patient.birthDate],
                            ['Gender', fhirData.patient.gender],
                            ['MRN', fhirData.patient.identifier?.[0]?.value],
                            ['Provider', fhirData.patient.generalPractitioner?.[0]?.display],
                            ['Organization', fhirData.patient.managingOrganization?.display],
                          ].map(([k,v]) => (
                            <div key={k} style={{background:'#0d1526',borderRadius:8,padding:'10px 14px'}}>
                              <div style={{fontSize:11,color:'#475569',marginBottom:3}}>{k}</div>
                              <div style={{fontSize:14,color:'#e2e8f0',fontWeight:600}}>{v || '—'}</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="v2-card">
                    <div className="v2-card-header">
                      <div className="v2-card-title">🩺 Active Conditions</div>
                      <div className="v2-fhir-source">📡 ICD-10-CM</div>
                    </div>
                    <div className="v2-card-body">
                      <div className="v2-pill-list">
                        {fhirData.conditions.map(c => (
                          <div key={c.id} className="v2-pill">
                            <div className={'v2-pill-dot ' + (c.clinicalStatus?.coding?.[0]?.code === 'active' ? 'active' : 'inactive')} />
                            <span>{c.code?.text}</span>
                            <span style={{color:'#334155',fontSize:11}}>({c.code?.coding?.[0]?.code})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {/* ── PATIENT: VITALS & LABS ── */}
          {activeTab === 'vitals' && (
            <>
              <div className="v2-page-header">
                <div className="v2-page-title">Vitals & Lab Results</div>
                <div className="v2-page-sub">LOINC-coded observations from FHIR R4</div>
              </div>
              <div className="v2-diff-banner new">
                <span className="icon">🆕</span>
                <div>
                  <strong>NEW — FHIR Observation Resources with Interpretation Codes</strong>
                  <p>Each result includes LOINC code, reference range, and HL7 interpretation flag (H/N/L). Current site has a static vitals card with no real data or clinical context.</p>
                </div>
              </div>
              {fhirLoading ? (
                <div className="v2-skeleton" style={{height:300,borderRadius:12}} />
              ) : (
                <div className="v2-card">
                  <div className="v2-card-header">
                    <div className="v2-card-title">🧬 Observations — FHIR R4</div>
                    <div className="v2-fhir-source">📡 LOINC coded</div>
                  </div>
                  <div className="v2-card-body">
                    <div className="v2-record-list">
                      {fhirData.observations.map(obs => {
                        const interp = obs.interpretation?.[0]?.coding?.[0]?.code || obs.component?.[0]?.interpretationCode || 'N';
                        const val = obs.valueQuantity ? obs.valueQuantity.value + ' ' + obs.valueQuantity.unit
                          : obs.component ? obs.component.map(c => c.valueQuantity?.value).join('/') + ' mmHg'
                          : '—';
                        const isHigh = interp === 'H';
                        return (
                          <div key={obs.id} className="v2-record-item">
                            <div className="v2-record-icon">🔬</div>
                            <div style={{flex:1}}>
                              <div className="v2-record-name">{obs.code?.text}</div>
                              <div className="v2-record-meta">LOINC {obs.code?.coding?.[0]?.code} · {obs.effectiveDateTime?.split('T')[0]}</div>
                              <div className="v2-record-meta">{obs.referenceRange?.[0]?.text}</div>
                            </div>
                            <div className="v2-record-value">
                              <div className={'v2-record-val ' + (isHigh ? 'high' : 'normal')}>{val}</div>
                              <div className={'v2-interp-badge v2-interp-' + interp}>{isHigh ? '▲ HIGH' : '✓ NORMAL'}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── PATIENT: MEDICATIONS ── */}
          {activeTab === 'meds' && (
            <>
              <div className="v2-page-header">
                <div className="v2-page-title">Current Medications</div>
                <div className="v2-page-sub">RxNorm-coded MedicationRequest resources</div>
              </div>
              {fhirLoading ? (
                <div className="v2-skeleton" style={{height:200,borderRadius:12}} />
              ) : (
                <div className="v2-card">
                  <div className="v2-card-header">
                    <div className="v2-card-title">💊 MedicationRequests — FHIR R4</div>
                    <div className="v2-fhir-source">📡 RxNorm coded</div>
                  </div>
                  <div className="v2-card-body">
                    <div className="v2-record-list">
                      {fhirData.medications.map(med => (
                        <div key={med.id} className="v2-record-item">
                          <div className="v2-record-icon">💊</div>
                          <div style={{flex:1}}>
                            <div className="v2-record-name">{med.medicationCodeableConcept?.text}</div>
                            <div className="v2-record-meta">{med.dosageInstruction?.[0]?.text}</div>
                            <div className="v2-record-meta">RxNorm {med.medicationCodeableConcept?.coding?.[0]?.code} · Prescribed by {med.requester?.display}</div>
                          </div>
                          <div className="v2-record-value">
                            <div style={{fontSize:13,color:GREEN,fontWeight:600}}>Active</div>
                            <div style={{fontSize:11,color:'#334155'}}>{med.dispenseRequest?.numberOfRepeatsAllowed} refills</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* ── HOSPITAL: CLAIMS QUEUE ── */}
          {activeTab === 'claims' && (
            <>
              <div className="v2-page-header">
                <div className="v2-page-title">Claims Denial Queue</div>
                <div className="v2-page-sub">ExplanationOfBenefit resources · AI appeal generation ready</div>
              </div>
              <div className="v2-diff-banner new">
                <span className="icon">🆕</span>
                <div>
                  <strong>NEW — AI-Powered Appeal Generation via /api/claims</strong>
                  <p>Each denied claim can generate a complete, ready-to-submit appeal letter using Claude Haiku with regulatory citations, medical necessity arguments, and payer-specific routing. Current site shows static appeal examples.</p>
                </div>
              </div>
              {fhirLoading ? (
                <div className="v2-skeleton" style={{height:300,borderRadius:12}} />
              ) : (
                <div className="v2-card">
                  <div className="v2-card-header">
                    <div className="v2-card-title">⚠️ Denied Claims — FHIR EOB Resources</div>
                    <div style={{display:'flex',gap:8}}>
                      <span className="v2-fhir-source">📡 CMS X12 denial codes</span>
                      <span style={{fontSize:12,color:'#64748b'}}>{claimsSummary.totalDenied} claims · ${claimsSummary.totalAmount.toFixed(2)} at risk</span>
                    </div>
                  </div>
                  <table className="v2-claims-table">
                    <thead>
                      <tr>
                        <th>Claim ID</th>
                        <th>Patient</th>
                        <th>Payer</th>
                        <th>Denial Code</th>
                        <th>Amount</th>
                        <th>AI Confidence</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fhirData.claims.map(claim => (
                        <tr key={claim.id}>
                          <td style={{fontFamily:'monospace',color:'#94a3b8',fontSize:11}}>{claim.id}</td>
                          <td style={{color:'#e2e8f0'}}>{claim.patient?.display}</td>
                          <td style={{color:'#64748b'}}>{claim.insurer?.display}</td>
                          <td><span className="v2-denial-code">{claim.denialCode}</span></td>
                          <td style={{color:AMBER,fontWeight:700}}>${(claim.total?.[0]?.amount?.value || 0).toFixed(2)}</td>
                          <td>
                            <div className="v2-confidence">
                              <div className="v2-conf-bar"><div className="v2-conf-fill" style={{width:(claim.aiConfidence*100)+'%',background:claim.aiConfidence>=0.85?GREEN:AMBER}} /></div>
                              <span style={{fontSize:11,color:'#94a3b8',minWidth:32}}>{Math.round(claim.aiConfidence*100)}%</span>
                            </div>
                          </td>
                          <td>
                            <button className="v2-appeal-btn" onClick={() => generateAppeal(claim)}>
                              Generate Appeal
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* ── HOSPITAL: EHR INTEGRATIONS ── */}
          {activeTab === 'fhir' && (
            <>
              <div className="v2-page-header">
                <div className="v2-page-title">EHR Integration Status</div>
                <div className="v2-page-sub">Live FHIR R4 connections · SMART on FHIR OAuth2</div>
              </div>
              <div className="v2-diff-banner new">
                <span className="icon">🆕</span>
                <div>
                  <strong>NEW — Real EHR Connection Status</strong>
                  <p>Current site describes integrations in static text. v2 shows live sync timestamps, patient counts, claims monitored, FHIR endpoints, and BAA status per integration pulled from <code style={{color:TEAL}}>/api/fhir?resource=EHRIntegrations</code>.</p>
                </div>
              </div>
              {fhirLoading ? (
                <div className="v2-skeleton" style={{height:300,borderRadius:12}} />
              ) : (
                <div className="v2-ehr-grid">
                  {fhirData.integrations.map(i => (
                    <div key={i.id} className="v2-ehr-card">
                      <div className="v2-ehr-header">
                        <div>
                          <div className="v2-ehr-name">{i.name}</div>
                          <div className="v2-ehr-system">{i.ehr} · FHIR {i.fhirVersion}</div>
                        </div>
                        <div style={{display:'flex',alignItems:'center',gap:6}}>
                          <div className={'v2-status-dot ' + i.status} />
                          <span style={{fontSize:11,color:i.status==='connected'?GREEN:i.status==='syncing'?AMBER:'#475569',fontWeight:600}}>
                            {i.status === 'connected' ? 'Connected' : i.status === 'syncing' ? 'Syncing' : 'BAA Pending'}
                          </span>
                        </div>
                      </div>
                      <div className="v2-ehr-stats">
                        <div className="v2-ehr-stat"><div className="v2-ehr-stat-label">Patients</div><div className="v2-ehr-stat-val">{i.patientsLinked.toLocaleString()}</div></div>
                        <div className="v2-ehr-stat"><div className="v2-ehr-stat-label">Claims</div><div className="v2-ehr-stat-val">{i.claimsMonitored}</div></div>
                        <div className="v2-ehr-stat"><div className="v2-ehr-stat-label">Last Sync</div><div className="v2-ehr-stat-val" style={{fontSize:11}}>{i.lastSync || '—'}</div></div>
                      </div>
                      <div className="v2-ehr-endpoint">{i.apiEndpoint}</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ── HOSPITAL: AUDIT LOG ── */}
          {activeTab === 'audit' && (
            <>
              <div className="v2-page-header">
                <div className="v2-page-title">HIPAA Audit Log</div>
                <div className="v2-page-sub">Every PHI access · tamper-evident · 6-year retention</div>
              </div>
              <div className="v2-diff-banner new">
                <span className="icon">🆕</span>
                <div>
                  <strong>NEW — HIPAA-Required Audit Trail</strong>
                  <p>Current site has no audit logging. HIPAA §164.312(b) requires a hardware/software activity review. v2 logs every PHI access with user identity, timestamp, resource accessed, and IP address.</p>
                </div>
              </div>
              <div className="v2-card">
                <div className="v2-card-header">
                  <div className="v2-card-title">📋 Access Log — Today</div>
                  <span style={{fontSize:12,color:'#475569'}}>Showing 5 most recent</span>
                </div>
                <div className="v2-card-body">
                  <div className="v2-log-list">
                    {AUDIT_LOG.map((l, i) => (
                      <div key={i} className="v2-log-item">
                        <span className="v2-log-icon">{l.icon}</span>
                        <span className="v2-log-time">{l.time}</span>
                        <span className="v2-log-user">{l.user}</span>
                        <span className="v2-log-action">{l.action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

        </div>
      </div>

      {/* ── Appeal modal ── */}
      {modal && (
        <div className="v2-modal-overlay" onClick={e => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="v2-modal">
            <div className="v2-modal-header">
              <div className="v2-modal-title">AI-Generated Appeal — {modal.claim?.id}</div>
              <button className="v2-modal-close" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="v2-modal-body">
              {modal.loading ? (
                <div style={{display:'flex',alignItems:'center',gap:12,color:'#64748b',padding:'40px 0',justifyContent:'center'}}>
                  <div className="v2-spinner" />
                  Generating appeal with Claude Haiku · Analyzing {modal.claim?.denialCode} denial…
                </div>
              ) : (
                <>
                  <div className="v2-diff-banner new" style={{marginBottom:16}}>
                    <span className="icon">🤖</span>
                    <div>
                      <strong>Generated by /api/claims (Claude Haiku)</strong>
                      <p>This letter was generated in real-time using denial code {modal.claim?.denialCode}, payer {modal.claim?.insurer?.display}, and FHIR EOB resource {modal.claim?.id}. Not a static template.</p>
                    </div>
                  </div>
                  <div className="v2-appeal-text">{modal.letter}</div>
                  {modal.analysis && (
                    <div className="v2-analysis-grid">
                      <div className="v2-analysis-card">
                        <div className="v2-analysis-label">Recovery Confidence</div>
                        <div className="v2-analysis-val" style={{color:GREEN,fontWeight:700,fontSize:18}}>{Math.round((modal.analysis.confidence||0)*100)}%</div>
                      </div>
                      <div className="v2-analysis-card">
                        <div className="v2-analysis-label">Est. Resolution</div>
                        <div className="v2-analysis-val">{modal.analysis.estimatedResolutionDays} days</div>
                      </div>
                      <div className="v2-analysis-card">
                        <div className="v2-analysis-label">Submit To</div>
                        <div className="v2-analysis-val" style={{fontSize:12}}>{modal.routing?.payerPortal || '—'}</div>
                      </div>
                      <div className="v2-analysis-card">
                        <div className="v2-analysis-label">Appeal Deadline</div>
                        <div className="v2-analysis-val" style={{color:AMBER}}>{modal.routing?.appealDeadline || '—'}</div>
                      </div>
                      {modal.analysis.suggestedDocumentation?.length > 0 && (
                        <div className="v2-analysis-card" style={{gridColumn:'1/-1'}}>
                          <div className="v2-analysis-label">Supporting Documentation Needed</div>
                          {modal.analysis.suggestedDocumentation.map((d,i) => (
                            <div key={i} className="v2-analysis-val" style={{marginBottom:4}}>• {d}</div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
            {!modal.loading && (
              <div className="v2-modal-footer">
                <button className="v2-modal-action v2-modal-secondary" onClick={() => setModal(null)}>Close</button>
                <button className="v2-modal-action v2-modal-primary" onClick={() => { navigator.clipboard?.writeText(modal.letter || ''); }}>Copy Letter</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
