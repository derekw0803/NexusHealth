/**
 * Hospitals page — NexusHealth hospital command center
 * Route: /hospitals
 */
import React, { useState } from 'react';

type HospPanel = 'denial' | 'analytics' | 'claims' | 'cfo' | 'ehr' | 'fhir' | 'security' | 'patients' | 'settings';

const NAV_ITEMS: { id: HospPanel; icon: string; label: string; badge?: number }[] = [
  { id: 'denial', icon: '⚠️', label: 'Denial Management', badge: 47 },
  { id: 'analytics', icon: '📊', label: 'Revenue Analytics' },
  { id: 'claims', icon: '📋', label: 'Claims Queue', badge: 12 },
  { id: 'cfo', icon: '💰', label: 'CFO Dashboard' },
  { id: 'ehr', icon: '🔗', label: 'EHR Integration' },
  { id: 'fhir', icon: '🌐', label: 'FHIR API' },
  { id: 'security', icon: '🔐', label: 'Security & HIPAA' },
  { id: 'patients', icon: '👥', label: 'Patient Activation' },
  { id: 'settings', icon: '⚙️', label: 'Settings' },
];

const DASH_METRICS = [
  { v: '22→9%', l: 'Denial rate reduction', d: '↓ 58% improvement', cls: 'up' },
  { v: '$847K', l: 'Month 1 recovered', d: '↑ 79% appeal win rate', cls: 'up' },
  { v: '4 min', l: 'Avg appeal assembly', d: 'vs 14 hrs manual', cls: 'up' },
  { v: '3%', l: 'NexusHealth fee', d: 'success-fee model', cls: '' },
];

const DENIAL_ROWS = [
  { id: 'CLM-44821', payer: 'Humana', code: 'CO-50', proc: '93000 · ECG', amount: '$540', conf: 92, cls: 'rf-high' },
  { id: 'CLM-44819', payer: 'BlueCross', code: 'CO-4', proc: '99213 · E&M Visit', amount: '$185', conf: 87, cls: 'rf-high' },
  { id: 'CLM-44801', payer: 'Aetna', code: 'CO-50', proc: '27447 · Knee Replace', amount: '$28,400', conf: 79, cls: 'rf-high' },
  { id: 'CLM-44798', payer: 'Medicare', code: 'CO-97', proc: '93306 · Echo w/ Dop', amount: '$1,240', conf: 61, cls: 'rf-med' },
  { id: 'CLM-44791', payer: 'Medicaid', code: 'CO-22', proc: '73721 · MRI Knee', amount: '$980', conf: 44, cls: 'rf-low' },
];

const PAYERS = [
  { name: 'Humana', rate: 26, bar: 90, cls: 'rf-high' },
  { name: 'BlueCross', rate: 19, bar: 65, cls: 'rf-med' },
  { name: 'Aetna', rate: 22, bar: 75, cls: 'rf-med' },
  { name: 'Medicare', rate: 14, bar: 48, cls: 'rf-low' },
  { name: 'United', rate: 24, bar: 82, cls: 'rf-high' },
];

export default function Hospitals(): React.ReactElement {
  const [panel, setPanel] = useState<HospPanel>('denial');
  const openModal = (id: string) => window._openModal?.(id);
  const toast = (type: string, title: string, msg: string) => window._toast?.(type, title, msg);

  return (
    <div id="sec-hospital" className="sec active">
      <div className="ctr">
        <div className="lbl rv">For Hospitals</div>
        <h2 className="rv">
          The hospital command center.<br /><span className="hospital-t">Every denied claim. Every dollar.</span>
        </h2>
        <p className="sub rv" style={{ marginTop: '12px' }}>
          AI-driven denial management. Real-time analytics. FHIR EHR integration.
          The CFO dashboard that makes the ROI impossible to ignore.
        </p>

        {/* Dashboard shell */}
        <div className="dash-shell rv">
          {/* Sidebar */}
          <div className="dash-sb">
            <div className="dash-sb-brand">
              <div style={{ fontSize: '.68rem', fontFamily: 'var(--font-m)', color: 'var(--text3)', letterSpacing: '.08em' }}>FISHER-TITUS</div>
              <div style={{ fontSize: '.88rem', color: 'var(--text)' }}>NexusHealth Portal</div>
            </div>
            <div className="dash-sb-section">Revenue Recovery</div>
            {NAV_ITEMS.slice(0, 4).map((n) => (
              <div
                key={n.id}
                className={`dash-sbn${panel === n.id ? ' a' : ''}`}
                onClick={() => setPanel(n.id)}
              >
                {n.icon} {n.label}
                {n.badge ? <span className="nb">{n.badge}</span> : null}
              </div>
            ))}
            <div className="dash-sb-section" style={{ marginTop: '8px' }}>Integration</div>
            {NAV_ITEMS.slice(4, 7).map((n) => (
              <div
                key={n.id}
                className={`dash-sbn${panel === n.id ? ' a' : ''}`}
                onClick={() => setPanel(n.id)}
              >
                {n.icon} {n.label}
              </div>
            ))}
            <div className="dash-sb-section" style={{ marginTop: '8px' }}>Patient</div>
            {NAV_ITEMS.slice(7).map((n) => (
              <div
                key={n.id}
                className={`dash-sbn${panel === n.id ? ' a' : ''}`}
                onClick={() => setPanel(n.id)}
              >
                {n.icon} {n.label}
              </div>
            ))}
            <div className="dash-stat">
              <div className="dash-stat-box">
                <div className="dash-stat-n">$847K</div>
                <div className="dash-stat-l">Month 1 recovered revenue</div>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="dash-main">

            {/* DENIAL MANAGEMENT */}
            {panel === 'denial' && (
              <>
                <div className="dash-toprow">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text)' }}>Denial Management</div>
                    <div style={{ fontSize: '.72rem', color: 'var(--text3)', fontFamily: 'var(--font-m)' }}>47 active denials · AI analysis available</div>
                  </div>
                  <button className="btn btn-teal btn-sm" onClick={() => toast('success', 'Batch Analysis', 'AI is analyzing 47 denials in parallel. Estimated 4 minutes.')}>
                    🤖 Analyze All
                  </button>
                </div>
                <div className="denial-alert">
                  <div className="da-icon">🚨</div>
                  <div>
                    <div className="da-title">High-Priority Denial Cluster</div>
                    <div className="da-body">12 Humana CO-50 denials this week. AI predicts 89% appeal success with complete cross-system patient records.</div>
                  </div>
                  <button className="da-act" onClick={() => toast('info', 'Batch Appeal', 'Batch appeal package assembled for 12 Humana CO-50 denials.')}>
                    Batch Appeal →
                  </button>
                </div>
                <div className="dash-metrics">
                  {DASH_METRICS.map((m) => (
                    <div key={m.l} className="dm">
                      <div className="dm-v">{m.v}</div>
                      <div className="dm-l">{m.l}</div>
                      <div className={`dm-d ${m.cls}`}>{m.d}</div>
                    </div>
                  ))}
                </div>
                <table className="dtable">
                  <thead>
                    <tr>
                      <th>Claim ID</th><th>Payer</th><th>Code</th><th>Procedure</th>
                      <th>Amount</th><th>AI Confidence</th><th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DENIAL_ROWS.map((r) => (
                      <tr key={r.id} style={{ cursor: 'pointer' }} onClick={() => toast('info', r.id, `${r.proc} · ${r.payer} · ${r.code}`)}>
                        <td style={{ fontFamily: 'var(--font-m)', fontSize: '.75rem', color: 'var(--text3)' }}>{r.id}</td>
                        <td style={{ fontSize: '.82rem' }}>{r.payer}</td>
                        <td><span className="badge b-red" style={{ fontSize: '.68rem' }}>{r.code}</span></td>
                        <td style={{ fontSize: '.8rem', color: 'var(--text2)' }}>{r.proc}</td>
                        <td style={{ fontWeight: 700, fontFamily: 'var(--font-m)', fontSize: '.82rem' }}>{r.amount}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="rbar"><div className={`rbar-fill ${r.cls}`} style={{ width: `${r.conf}%` }} /></div>
                            <span style={{ fontSize: '.72rem', color: 'var(--text3)', fontFamily: 'var(--font-m)' }}>{r.conf}%</span>
                          </div>
                        </td>
                        <td>
                          <button className="btn btn-teal btn-sm" onClick={(e) => { e.stopPropagation(); toast('success', 'Appeal Ready', `AI appeal assembled for ${r.id}.`); }}>
                            🤖 Analyze
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}

            {/* ANALYTICS */}
            {panel === 'analytics' && (
              <>
                <div className="dash-toprow">
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Revenue Analytics</div>
                </div>
                <div className="dash-metrics">
                  <div className="dm"><div className="dm-v" style={{ color: 'var(--teal3)' }}>$9.2M</div><div className="dm-l">Annual denied revenue (est.)</div></div>
                  <div className="dm"><div className="dm-v" style={{ color: 'var(--green)' }}>$847K</div><div className="dm-l">Recovered month 1</div></div>
                  <div className="dm"><div className="dm-v" style={{ color: 'var(--gold2)' }}>22→9%</div><div className="dm-l">Denial rate trajectory</div></div>
                  <div className="dm"><div className="dm-v">$3.2M</div><div className="dm-l">Projected Year 1 recovery</div></div>
                </div>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: '.68rem', color: 'var(--text3)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
                  Denial Rate by Payer
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {PAYERS.map((p) => (
                    <div key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontFamily: 'var(--font-m)', fontSize: '.75rem', minWidth: '80px', color: 'var(--text2)' }}>{p.name}</span>
                      <div className="rbar" style={{ flex: 1 }}><div className={`rbar-fill ${p.cls}`} style={{ width: `${p.bar}%` }} /></div>
                      <span style={{ fontSize: '.72rem', color: 'var(--text3)', fontFamily: 'var(--font-m)', minWidth: '32px', textAlign: 'right' }}>{p.rate}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* CFO DASHBOARD */}
            {panel === 'cfo' && (
              <>
                <div className="dash-toprow">
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>CFO Dashboard</div>
                  <button className="btn btn-ghost btn-sm" onClick={() => toast('info', 'Exporting', 'Board-ready PDF generating...')}>Export PDF</button>
                </div>
                <div className="dash-metrics" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
                  <div className="dm"><div className="dm-v" style={{ color: 'var(--teal3)' }}>2.6–3.8×</div><div className="dm-l">ROI on NexusHealth contract</div><div className="dm-d up">Payback in Q1</div></div>
                  <div className="dm"><div className="dm-v" style={{ color: 'var(--green)' }}>$847K</div><div className="dm-l">Revenue recovered month 1</div><div className="dm-d up">vs $0 pre-NexusHealth</div></div>
                  <div className="dm"><div className="dm-v" style={{ color: 'var(--gold2)' }}>$120K</div><div className="dm-l">Annual contract value (ACV)</div><div className="dm-d" style={{ color: 'var(--text3)' }}>Pilot fee credited 100%</div></div>
                </div>
                <div style={{ background: 'linear-gradient(135deg,rgba(10,185,147,.08),var(--bg3))', border: '1px solid rgba(10,185,147,.2)', borderRadius: 'var(--r2)', padding: '20px' }}>
                  <div style={{ fontFamily: 'var(--font-m)', fontSize: '.7rem', color: 'var(--teal2)', marginBottom: '10px' }}>BOARD SUMMARY</div>
                  <p style={{ fontSize: '.85rem', lineHeight: 1.8, color: 'var(--text2)' }}>
                    NexusHealth recovered $847,000 in denied claim revenue in Month 1 against a $40K pilot fee. The 22% baseline denial rate has dropped to 9.2%.
                    At full-year run rate, projected annual recovery is $3.2M against $120K ACV — a <strong style={{ color: 'var(--teal3)' }}>26.7× ROI</strong>.
                  </p>
                  <button className="btn btn-teal btn-sm" style={{ marginTop: '14px' }} onClick={() => openModal('demo-request')}>
                    Schedule CFO Briefing →
                  </button>
                </div>
              </>
            )}

            {/* EHR */}
            {panel === 'ehr' && (
              <>
                <div className="dash-toprow"><div style={{ fontWeight: 700, fontSize: '1.05rem' }}>EHR Integration Status</div></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    { sys: 'Oracle Cerner Millennium', status: '✓ CONNECTED', cls: 'b-teal', detail: 'FHIR R4 · SMART on FHIR v2 · Live since Q1 2026' },
                    { sys: 'Epic MyChart', status: '⏳ Q1 2027', cls: 'b-amber', detail: 'App Orchard submission in progress · Cohort 2' },
                    { sys: 'athenahealth', status: '○ PLANNED', cls: 'b-hospital', detail: 'Roadmap Q3 2027 · FHIR R4 certified' },
                    { sys: 'MEDITECH Expanse', status: '○ PLANNED', cls: 'b-hospital', detail: 'Roadmap Q4 2027 · CommonWell connected' },
                  ].map((e) => (
                    <div key={e.sys} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 'var(--r2)', padding: '14px 18px' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '.88rem' }}>{e.sys}</div>
                        <div style={{ fontSize: '.72rem', color: 'var(--text3)', fontFamily: 'var(--font-m)', marginTop: '2px' }}>{e.detail}</div>
                      </div>
                      <span className={`badge ${e.cls}`}>{e.status}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* FHIR */}
            {panel === 'fhir' && (
              <>
                <div className="dash-toprow"><div style={{ fontWeight: 700, fontSize: '1.05rem' }}>FHIR R4 API Console</div></div>
                <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--r2)', padding: '16px', fontFamily: 'var(--font-m)', fontSize: '.78rem', lineHeight: 1.8 }}>
                  <div style={{ color: 'var(--text3)' }}># NexusHealth FHIR R4 Endpoint</div>
                  <div style={{ color: 'var(--teal2)' }}>Base URL: https://api.nexushealth.io/fhir/r4</div>
                  <div style={{ color: 'var(--text3)', marginTop: '8px' }}># Patient full history</div>
                  <div><span style={{ color: 'var(--gold2)' }}>GET</span> <span style={{ color: 'var(--teal3)' }}>/Patient/{'{'}<span style={{ color: 'var(--text)' }}>id</span>{'}'}</span>/$everything</div>
                  <div style={{ color: 'var(--text3)', marginTop: '8px' }}># Submit claim</div>
                  <div><span style={{ color: 'var(--patient2)' }}>POST</span> <span style={{ color: 'var(--teal3)' }}>/Claim</span></div>
                  <div style={{ color: 'var(--text3)', marginTop: '8px' }}># Check denial response</div>
                  <div><span style={{ color: 'var(--gold2)' }}>GET</span> <span style={{ color: 'var(--teal3)' }}>/ClaimResponse?claim={'{'}<span style={{ color: 'var(--text)' }}>id</span>{'}'}</span></div>
                </div>
                <div style={{ marginTop: '14px' }}>
                  <button className="btn btn-teal btn-sm" onClick={() => toast('info', 'API Docs', 'Full API reference available to pilot hospitals.')}>
                    View Full API Docs →
                  </button>
                </div>
              </>
            )}

            {/* SECURITY */}
            {panel === 'security' && (
              <>
                <div className="dash-toprow"><div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Security &amp; HIPAA Compliance</div></div>
                {[
                  { icon: '✓', label: 'HIPAA BAA signed', cls: 'up' },
                  { icon: '✓', label: 'SOC 2 Type I certified', cls: 'up' },
                  { icon: '✓', label: 'AES-256 encryption at rest', cls: 'up' },
                  { icon: '✓', label: 'PHI audit logging active (§164.312(b))', cls: 'up' },
                  { icon: '✓', label: 'Zero-knowledge architecture', cls: 'up' },
                  { icon: '✓', label: 'Pen test complete (Q1 2026) — zero critical findings', cls: 'up' },
                ].map((s) => (
                  <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ color: 'var(--green)', fontWeight: 700 }}>{s.icon}</span>
                    <span style={{ fontSize: '.85rem', color: 'var(--text2)' }}>{s.label}</span>
                  </div>
                ))}
              </>
            )}

            {/* PATIENTS */}
            {panel === 'patients' && (
              <>
                <div className="dash-toprow">
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Patient Activation</div>
                </div>
                <div className="dash-metrics">
                  <div className="dm"><div className="dm-v" style={{ color: 'var(--teal3)' }}>1,240</div><div className="dm-l">Active patient accounts</div><div className="dm-d up">↑ 82 this week</div></div>
                  <div className="dm"><div className="dm-v">68%</div><div className="dm-l">Activation rate</div><div className="dm-d up">vs 41% national avg</div></div>
                  <div className="dm"><div className="dm-v" style={{ color: 'var(--gold2)' }}>4.1×</div><div className="dm-l">Weekly opens</div></div>
                  <div className="dm"><div className="dm-v">$0</div><div className="dm-l">Patient CAC (included)</div></div>
                </div>
                <div style={{ background: 'var(--bg3)', borderRadius: 'var(--r2)', padding: '16px' }}>
                  <div style={{ fontSize: '.78rem', color: 'var(--text2)', lineHeight: 1.8 }}>
                    NexusHealth patient app activation is included in your contract. Post-visit activation emails go out automatically via your EHR patient portal. Zero additional work from your team.
                  </div>
                  <button className="btn btn-ghost btn-sm" style={{ marginTop: '12px' }}
                    onClick={() => toast('info', 'Activation Report', 'Full patient activation analytics available in the CFO dashboard.')}>
                    Download Activation Report
                  </button>
                </div>
              </>
            )}

            {/* SETTINGS */}
            {panel === 'settings' && (
              <>
                <div className="dash-toprow"><div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Hospital Settings</div></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ background: 'var(--bg3)', borderRadius: 'var(--r2)', padding: '16px' }}>
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>Fisher-Titus Medical Center</div>
                    <div style={{ fontSize: '.75rem', color: 'var(--text3)', fontFamily: 'var(--font-m)' }}>Hospital ID: FISHER-TITUS · Norwalk, OH · 99-bed acute + SNF + ALF</div>
                  </div>
                  <button className="btn btn-ghost btn-sm" style={{ width: 'fit-content' }} onClick={() => openModal('demo-request')}>Contact Customer Success →</button>
                </div>
              </>
            )}

            {/* CLAIMS QUEUE */}
            {panel === 'claims' && (
              <>
                <div className="dash-toprow">
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Claims Queue</div>
                  <button className="btn btn-teal btn-sm" onClick={() => toast('info', 'Full Claims Hub', 'Visit /v2/claims-hub for the full interactive claims management experience.')}>
                    Open Full Claims Hub →
                  </button>
                </div>
                <p style={{ fontSize: '.85rem', color: 'var(--text2)', lineHeight: 1.7 }}>
                  12 claims awaiting action. The full real-time claims hub with AI analysis, appeal assembly, and audit log is available at{' '}
                  <a href="/v2/claims-hub" style={{ color: 'var(--teal2)' }}>/v2/claims-hub</a>.
                </p>
              </>
            )}
          </div>
        </div>

        {/* CTA for hospitals */}
        <div style={{ marginTop: '56px', textAlign: 'center' }}>
          <button className="btn btn-hospital btn-lg" onClick={() => openModal('demo-request')}>
            Book Hospital Demo →
          </button>
          <p style={{ fontSize: '.75rem', color: 'var(--text3)', marginTop: '12px' }}>
            90-minute CFO walkthrough · Custom denial model included free · Pilot LOI target: 30 days
          </p>
        </div>
      </div>
    </div>
  );
}
