/**
 * V2 page — NexusHealth v2 Integration Layer Demo.
 *
 * Route: /v2
 *
 * Migrated from src/app/v2/page.js.
 * All internal fetch calls are repointed to VITE_API_BASE_URL.
 *
 * The component is a full auth wall + FHIR R4 live demo. Users select
 * a role (Hospital / Patient), enter demo credentials, and then see
 * live FHIR data fetched from the Express backend.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';

const TEAL   = '#0AB993';
const DARK   = '#0a0f1a';
const CARD   = '#111827';
const BORDER = '#1e2d3d';
const RED    = '#ef4444';
const AMBER  = '#f59e0b';
const GREEN  = '#10b981';

const API_BASE = (import.meta.env['VITE_API_BASE_URL'] as string | undefined) || 'http://localhost:3001';

const DEMO_USERS = {
  hospital: { name: 'Sarah Mitchell, RCM Director', hospital: 'Fisher-Titus Medical Center', id: 'FISHER-TITUS' },
  patient:  { name: 'James Morrison', dob: '1972-04-15', id: 'P-001-DEMO' },
};

type Role = 'hospital' | 'patient';

/**
 * V2 integration demo page with auth wall and live FHIR data.
 */
export default function V2(): React.ReactElement {
  const [role,       setRole]       = useState<Role>('hospital');
  const [authed,     setAuthed]     = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [activeTab,  setActiveTab]  = useState('overview');
  const [fhirData,   setFhirData]   = useState<Record<string, unknown>>({});
  const [fhirLoading, setFhirLoading] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passRef  = useRef<HTMLInputElement>(null);

  const loadFhirResource = useCallback(async (resource: string) => {
    setFhirLoading(true);
    const user = DEMO_USERS[role];
    const params = new URLSearchParams({ resource });
    if (resource !== 'EHRIntegrations') {
      if (role === 'hospital') {
        params.set('hospitalId', (user as typeof DEMO_USERS['hospital']).id);
      } else {
        params.set('patientId', (user as typeof DEMO_USERS['patient']).id);
      }
    }
    try {
      const res  = await fetch(`${API_BASE}/api/fhir?${params}`);
      const data = await res.json() as unknown;
      setFhirData(prev => ({ ...prev, [resource]: data }));
    } catch { /* ignore */ } finally {
      setFhirLoading(false);
    }
  }, [role]);

  useEffect(() => {
    if (authed) {
      void loadFhirResource(role === 'hospital' ? 'ExplanationOfBenefit' : 'Patient');
    }
  }, [authed, role, loadFhirResource]);

  const handleLogin = useCallback(async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    setAuthed(true);
    setLoading(false);
  }, []);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') void handleLogin();
  }, [handleLogin]);

  // ── Styles ──────────────────────────────────────────────────────────────────
  const styles = `
    .v2-shell{min-height:100vh;display:flex;flex-direction:column;background:${DARK};color:#e2e8f0;font-family:'Instrument Sans',system-ui,sans-serif}
    .v2-bar{background:#060c15;border-bottom:1px solid ${BORDER};padding:0 24px;height:56px;display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;z-index:100}
    .v2-logo{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;color:#fff;text-decoration:none}
    .v2-hex{color:${TEAL};font-size:22px}
    .v2-badge{font-size:10px;font-weight:700;padding:2px 8px;border-radius:4px;background:${TEAL}22;color:${TEAL};border:1px solid ${TEAL}44;text-transform:uppercase;letter-spacing:.08em}
    .v2-auth{flex:1;display:flex;align-items:center;justify-content:center;padding:40px 16px;background-image:radial-gradient(ellipse 80% 50% at 50% -20%,${TEAL}18 0%,transparent 70%)}
    .v2-auth-card{background:${CARD};border:1px solid ${BORDER};border-radius:16px;padding:40px;width:100%;max-width:440px}
    .v2-roles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:24px}
    .v2-role-btn{background:#0d1526;border:2px solid ${BORDER};border-radius:10px;padding:16px 12px;cursor:pointer;text-align:center;transition:all .15s;color:#e2e8f0}
    .v2-role-btn:hover{border-color:${TEAL}66}
    .v2-role-btn.active{border-color:${TEAL};background:${TEAL}12}
    .v2-inp{width:100%;background:#0d1526;border:1px solid ${BORDER};border-radius:8px;padding:10px 14px;color:#e2e8f0;font-size:14px;outline:none;margin-top:6px;margin-bottom:14px;transition:border-color .15s}
    .v2-inp:focus{border-color:${TEAL}66}
    .v2-btn{width:100%;background:${TEAL};color:#fff;border:none;border-radius:8px;padding:12px;font-size:14px;font-weight:600;cursor:pointer;transition:opacity .15s}
    .v2-btn:hover{opacity:.9}
    .v2-main{display:grid;grid-template-columns:220px 1fr;flex:1}
    .v2-side{background:#060c15;border-right:1px solid ${BORDER};padding:16px 0;display:flex;flex-direction:column;position:sticky;top:56px;height:calc(100vh - 56px);overflow-y:auto}
    .v2-side-btn{display:flex;align-items:center;gap:10px;padding:10px 16px;cursor:pointer;border:none;background:transparent;width:100%;text-align:left;color:#94a3b8;font-size:13px;transition:all .12s}
    .v2-side-btn:hover{background:#0d1a2a;color:#e2e8f0}
    .v2-side-btn.active{background:${TEAL}10;color:${TEAL};border-left:3px solid ${TEAL}}
    .v2-content{padding:32px;overflow-y:auto}
    .v2-section-title{font-size:22px;font-weight:700;color:#fff;margin-bottom:8px}
    .v2-section-sub{font-size:13px;color:#64748b;margin-bottom:28px}
    .v2-data-card{background:${CARD};border:1px solid ${BORDER};border-radius:12px;padding:20px;margin-bottom:16px}
    .v2-data-pre{background:#060c15;border:1px solid ${BORDER};border-radius:8px;padding:14px;font-family:'JetBrains Mono',monospace;font-size:11px;color:${TEAL};overflow:auto;max-height:400px;white-space:pre-wrap}
    .v2-resource-btns{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
    .v2-resource-btn{background:#1a2535;border:1px solid ${BORDER};border-radius:6px;padding:6px 12px;font-size:12px;color:#94a3b8;cursor:pointer;transition:all .12s}
    .v2-resource-btn:hover{border-color:${TEAL}66;color:${TEAL}}
    .v2-stat-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:24px}
    .v2-stat{background:${CARD};border:1px solid ${BORDER};border-radius:10px;padding:16px}
    .v2-stat-val{font-size:24px;font-weight:700;color:${TEAL}}
    .v2-stat-lbl{font-size:12px;color:#64748b;margin-top:4px}
    .v2-link-btn{display:inline-flex;align-items:center;gap:6px;background:transparent;border:1px solid ${BORDER};border-radius:6px;padding:6px 12px;color:#94a3b8;font-size:12px;cursor:pointer;text-decoration:none;transition:all .12s;margin-right:8px}
    .v2-link-btn:hover{border-color:${TEAL}66;color:${TEAL}}
  `;

  const TABS: Array<{ id: string; icon: string; label: string }> = role === 'hospital'
    ? [
        { id: 'overview',  icon: '📊', label: 'Dashboard' },
        { id: 'claims',    icon: '📋', label: 'Denied Claims' },
        { id: 'fhir',      icon: '🔗', label: 'FHIR Data' },
        { id: 'analytics', icon: '📈', label: 'Analytics' },
      ]
    : [
        { id: 'overview',  icon: '🏠', label: 'My Health' },
        { id: 'records',   icon: '📋', label: 'Records' },
        { id: 'fhir',      icon: '🔗', label: 'FHIR Data' },
        { id: 'share',     icon: '🔗', label: 'Share' },
      ];

  const renderContent = () => {
    if (activeTab === 'fhir') {
      const resources = role === 'hospital'
        ? ['ExplanationOfBenefit', 'EHRIntegrations']
        : ['Patient', 'Condition', 'Observation', 'MedicationRequest'];
      return (
        <div>
          <div className="v2-section-title">FHIR R4 Live Data</div>
          <div className="v2-section-sub">Real-time data from Oracle Cerner Millennium via FHIR R4 API</div>
          <div className="v2-resource-btns">
            {resources.map(r => (
              <button key={r} className="v2-resource-btn" onClick={() => void loadFhirResource(r)}>{r}</button>
            ))}
          </div>
          {fhirLoading && <div style={{ color: TEAL, fontFamily: 'monospace', fontSize: '12px' }}>Loading FHIR data…</div>}
          {Object.entries(fhirData).map(([resource, data]) => (
            <div key={resource} className="v2-data-card">
              <div style={{ fontSize: '12px', fontWeight: 700, color: TEAL, marginBottom: '10px', fontFamily: 'monospace' }}>{resource}</div>
              <pre className="v2-data-pre">{JSON.stringify(data, null, 2)}</pre>
            </div>
          ))}
        </div>
      );
    }

    if (role === 'hospital' && activeTab === 'claims') {
      const claims = (fhirData['ExplanationOfBenefit'] as { entry?: Array<{ resource: Record<string, unknown> }> } | undefined)?.entry || [];
      return (
        <div>
          <div className="v2-section-title">Denied Claims</div>
          <div className="v2-section-sub">AI-powered appeal management — Fisher-Titus Medical Center</div>
          <div className="v2-stat-grid">
            <div className="v2-stat"><div className="v2-stat-val">{claims.length}</div><div className="v2-stat-lbl">Denied Claims</div></div>
            <div className="v2-stat"><div className="v2-stat-val" style={{ color: GREEN }}>{claims.filter(c => (c.resource as { aiAppealReady?: boolean }).aiAppealReady).length}</div><div className="v2-stat-lbl">AI Appeal Ready</div></div>
            <div className="v2-stat"><div className="v2-stat-val" style={{ color: AMBER }}>${claims.reduce((s, c) => s + ((c.resource as { total?: Array<{ amount?: { value?: number } }> }).total?.[0]?.amount?.value || 0), 0).toFixed(0)}</div><div className="v2-stat-lbl">At Risk</div></div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
            <a className="v2-link-btn" href="/v2/claims-hub">Open Claims Hub →</a>
            <a className="v2-link-btn" href="/v2/demo">Run Pipeline Demo →</a>
          </div>
        </div>
      );
    }

    // Default overview
    const user = DEMO_USERS[role];
    return (
      <div>
        <div className="v2-section-title">
          {role === 'hospital' ? '🏥 Hospital Dashboard' : '🧑‍⚕️ Patient Portal'}
        </div>
        <div className="v2-section-sub">
          Welcome back, {role === 'hospital' ? (user as typeof DEMO_USERS['hospital']).name : (user as typeof DEMO_USERS['patient']).name}
        </div>
        <div className="v2-stat-grid">
          {role === 'hospital' ? (
            <>
              <div className="v2-stat"><div className="v2-stat-val">3</div><div className="v2-stat-lbl">Denied Claims</div></div>
              <div className="v2-stat"><div className="v2-stat-val" style={{ color: GREEN }}>73%</div><div className="v2-stat-lbl">Appeal Overturn Rate</div></div>
              <div className="v2-stat"><div className="v2-stat-val" style={{ color: AMBER }}>$1,287</div><div className="v2-stat-lbl">At Risk</div></div>
              <div className="v2-stat"><div className="v2-stat-val">1,247</div><div className="v2-stat-lbl">Patients Linked</div></div>
            </>
          ) : (
            <>
              <div className="v2-stat"><div className="v2-stat-val">3</div><div className="v2-stat-lbl">Active Conditions</div></div>
              <div className="v2-stat"><div className="v2-stat-val">4</div><div className="v2-stat-lbl">Recent Labs</div></div>
              <div className="v2-stat"><div className="v2-stat-val">3</div><div className="v2-stat-lbl">Medications</div></div>
              <div className="v2-stat"><div className="v2-stat-val" style={{ color: RED }}>1</div><div className="v2-stat-lbl">Denied Claims</div></div>
            </>
          )}
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button className="v2-link-btn" onClick={() => setActiveTab('fhir')}>View FHIR Data →</button>
          {role === 'hospital' && <a className="v2-link-btn" href="/v2/demo">Run Pipeline Demo →</a>}
        </div>
      </div>
    );
  };

  return (
    <>
      <style>{styles}</style>
      <div className="v2-shell">
        {/* Top bar */}
        <div className="v2-bar">
          <a href="/" className="v2-logo">
            <span className="v2-hex">⬡</span>
            NexusHealth
            <span className="v2-badge">v2</span>
          </a>
          {authed && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '13px', color: '#94a3b8' }}>
                {role === 'hospital'
                  ? DEMO_USERS.hospital.name
                  : DEMO_USERS.patient.name}
              </span>
              <button
                style={{ background: 'transparent', border: `1px solid ${BORDER}`, color: '#94a3b8', padding: '6px 14px', borderRadius: '7px', fontSize: '13px', cursor: 'pointer' }}
                onClick={() => { setAuthed(false); setFhirData({}); }}
              >
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Auth wall */}
        {!authed ? (
          <div className="v2-auth">
            <div className="v2-auth-card">
              <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>Sign In to NexusHealth</h2>
              <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '24px' }}>Demo credentials — select your role and click Sign In</p>
              <div className="v2-roles">
                {(['hospital', 'patient'] as Role[]).map(r => (
                  <button
                    key={r}
                    className={`v2-role-btn${role === r ? ' active' : ''}`}
                    onClick={() => setRole(r)}
                  >
                    <div style={{ fontSize: '24px', marginBottom: '6px' }}>{r === 'hospital' ? '🏥' : '🧑‍⚕️'}</div>
                    <div style={{ fontWeight: 600, fontSize: '13px' }}>{r === 'hospital' ? 'Hospital' : 'Patient'}</div>
                    <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>{r === 'hospital' ? 'RCM / CFO view' : 'Personal health view'}</div>
                  </button>
                ))}
              </div>
              <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 500 }}>Email</label>
              <input
                ref={emailRef}
                className="v2-inp"
                type="email"
                defaultValue={role === 'hospital' ? 'sarah.mitchell@fishertitus.org' : 'james.morrison@email.com'}
                onKeyDown={handleKeyDown}
              />
              <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 500 }}>Password</label>
              <input ref={passRef} className="v2-inp" type="password" defaultValue="demo-2026" onKeyDown={handleKeyDown} />
              <button className="v2-btn" onClick={() => void handleLogin()} disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In →'}
              </button>
              <p style={{ fontSize: '11px', color: '#334155', textAlign: 'center', marginTop: '14px' }}>
                Demo environment · No real PHI · HIPAA-safe
              </p>
            </div>
          </div>
        ) : (
          /* Authenticated main layout */
          <div className="v2-main">
            {/* Sidebar */}
            <div className="v2-side">
              <div style={{ padding: '8px 16px 4px', fontSize: '10px', fontWeight: 700, letterSpacing: '.1em', color: '#334155', textTransform: 'uppercase' }}>Navigation</div>
              {TABS.map(t => (
                <button
                  key={t.id}
                  className={`v2-side-btn${activeTab === t.id ? ' active' : ''}`}
                  onClick={() => setActiveTab(t.id)}
                >
                  <span>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              ))}
              <div style={{ marginTop: 'auto', padding: '16px', borderTop: `1px solid ${BORDER}` }}>
                <a href="/v2/claims-hub" className="v2-link-btn" style={{ display: 'block', marginBottom: '8px', textAlign: 'center' }}>Claims Hub</a>
                <a href="/v2/demo" className="v2-link-btn" style={{ display: 'block', textAlign: 'center' }}>Pipeline Demo</a>
              </div>
            </div>
            {/* Content */}
            <div className="v2-content">
              {renderContent()}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
