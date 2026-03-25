/**
 * Patients page — NexusHealth patient portal demo
 * Route: /patients
 */
import React, { useState } from 'react';

type PortalTab = 'overview' | 'records' | 'labs' | 'medications' | 'priorauth' | 'share';

const TABS: { id: PortalTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'records', label: 'Records' },
  { id: 'labs', label: 'Labs & Imaging' },
  { id: 'medications', label: 'Medications' },
  { id: 'priorauth', label: 'Prior Auth' },
  { id: 'share', label: 'Share Access' },
];

const HEALTH_KPIS = [
  { cls: 'ok', lbl: 'LAST VISIT', val: 'Mar 12', sub: 'Dr. Chen · Providence' },
  { cls: 'warn', lbl: 'OPEN ALERTS', val: '2', sub: '1 urgent · 1 informational' },
  { cls: 'ok', lbl: 'ACTIVE RX', val: '4', sub: 'All current · verified' },
  { cls: '', lbl: 'PRIOR AUTHS', val: '3', sub: '2 approved · 1 in review' },
];

const TIMELINE = [
  { dot: '#10B981', title: 'Cardiology visit — Dr. Reynolds, UCSF', meta: 'Mar 8, 2026 · UCSF Medical Center' },
  { dot: '#F59E0B', title: 'Lab results: CBC, CMP, Lipid Panel', meta: 'Mar 6, 2026 · Quest Diagnostics' },
  { dot: '#EF4444', title: 'Prior auth DENIED — Humana', meta: 'Feb 28, 2026 · metoprolol succinate · AI appeal in progress' },
  { dot: '#0EA5E9', title: 'Chest X-Ray · DICOM available', meta: 'Feb 20, 2026 · Stanford Health Imaging' },
  { dot: '#10B981', title: 'Prescription filled — Lisinopril 10mg', meta: 'Feb 18, 2026 · CVS Pharmacy · 90-day supply' },
];

const LABS = [
  { name: 'HbA1c', val: '5.7%', ref: '<5.7', status: 'ok', lbl: 'BORDERLINE', date: 'Mar 6, 2026' },
  { name: 'LDL Cholesterol', val: '142 mg/dL', ref: '<100', status: 'warn', lbl: 'HIGH', date: 'Mar 6, 2026' },
  { name: 'HDL Cholesterol', val: '58 mg/dL', ref: '>40', status: 'ok', lbl: 'NORMAL', date: 'Mar 6, 2026' },
  { name: 'eGFR', val: '82 mL/min', ref: '>60', status: 'ok', lbl: 'NORMAL', date: 'Mar 6, 2026' },
  { name: 'TSH', val: '2.3 mIU/L', ref: '0.4–4.0', status: 'ok', lbl: 'NORMAL', date: 'Mar 6, 2026' },
  { name: 'Troponin I', val: '<0.01 ng/mL', ref: '<0.04', status: 'ok', lbl: 'NORMAL', date: 'Feb 20, 2026' },
];

const MEDS = [
  { name: 'Lisinopril 10mg', schedule: 'Once daily', filled: 'CVS Pharmacy · 90-day', status: 'ACTIVE', dot: '#10B981' },
  { name: 'Metoprolol succinate 25mg', schedule: 'Once daily', filled: 'Pending prior auth', status: 'AUTH REQUIRED', dot: '#F59E0B' },
  { name: 'Atorvastatin 40mg', schedule: 'Once daily at bedtime', filled: 'Walgreens · 30-day', status: 'ACTIVE', dot: '#10B981' },
  { name: 'Aspirin 81mg', schedule: 'Once daily', filled: 'OTC — any pharmacy', status: 'ACTIVE', dot: '#10B981' },
];

const PA_ITEMS = [
  { drug: 'Metoprolol succinate 25mg', payer: 'Humana', status: 'DENIED', dot: '#EF4444', sub: 'CO-50 · AI appeal assembled · 79% win probability', ai: true },
  { drug: 'Cardiac MRI w/ contrast', payer: 'BlueCross BlueShield', status: 'APPROVED', dot: '#10B981', sub: 'PA-24819274 · Valid 90 days · UCSF Medical Center', ai: false },
  { drug: 'Home blood pressure monitoring kit', payer: 'Medicare Part B', status: 'IN REVIEW', dot: '#F59E0B', sub: 'Submitted Feb 22 · Expected decision Mar 24', ai: false },
];

export default function Patients(): React.ReactElement {
  const [tab, setTab] = useState<PortalTab>('overview');
  const openModal = (id: string) => window._openModal?.(id);
  const toast = (type: string, title: string, msg: string) => window._toast?.(type, title, msg);

  return (
    <div id="sec-patient" className="sec active">
      <div className="ctr">
        <div className="lbl rv">For Patients</div>
        <h2 className="rv">Your health, complete.<br /><span className="teal-t">Every record. Every result. Yours.</span></h2>
        <p className="sub rv" style={{ marginTop: '12px' }}>
          See everything your doctors see. Get real-time lab results. Track prior authorizations.
          Share records with one tap. Free, through your hospital.
        </p>

        {/* Portal shell */}
        <div className="portal-shell rv">
          <div className="portal-topbar">
            <div className="portal-tabs">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  className={`ptab${tab === t.id ? ' a' : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontFamily: 'var(--font-m)', fontSize: '.72rem', color: 'var(--text3)' }}>Sarah M. · MRN 449-2819</span>
              <span className="badge b-teal">● Live</span>
            </div>
          </div>

          <div className="portal-body">

            {/* OVERVIEW */}
            {tab === 'overview' && (
              <>
                <div className="health-kpis">
                  {HEALTH_KPIS.map((k) => (
                    <div key={k.lbl} className={`hkpi${k.cls ? ' ' + k.cls : ''}`}>
                      <div className="hkpi-lbl">{k.lbl}</div>
                      <div className="hkpi-val">{k.val}</div>
                      <div className="hkpi-sub">{k.sub}</div>
                    </div>
                  ))}
                </div>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: '.68rem', color: 'var(--text3)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: '12px' }}>
                  Recent Timeline
                </div>
                <div className="timeline">
                  {TIMELINE.map((item) => (
                    <div key={item.title} className="tl-item" onClick={() => toast('info', item.title, item.meta)}>
                      <div className="tl-dot" style={{ background: item.dot }} />
                      <div className="tl-info">
                        <div className="tl-title">{item.title}</div>
                        <div className="tl-meta">{item.meta}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* RECORDS */}
            {tab === 'records' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div style={{ fontFamily: 'var(--font-m)', fontSize: '.68rem', color: 'var(--text3)', letterSpacing: '.08em', textTransform: 'uppercase' }}>
                    Connected Sources (4)
                  </div>
                  <button className="btn btn-teal btn-sm" onClick={() => openModal('connect-ehr')}>+ Connect EHR</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    { sys: 'UCSF Medical Center', ehr: 'Epic MyChart', records: '847 records', last: 'Synced 2 min ago', dot: '#10B981' },
                    { sys: 'Stanford Health Care', ehr: 'Epic MyChart', records: '312 records', last: 'Synced 8 min ago', dot: '#10B981' },
                    { sys: 'Quest Diagnostics', ehr: 'Quest Patient Portal', records: '42 lab reports', last: 'Synced 4 hr ago', dot: '#10B981' },
                    { sys: 'CVS Pharmacy', ehr: 'CVS Caremark', records: '18 Rx fills', last: 'Synced 1 hr ago', dot: '#F59E0B' },
                  ].map((s) => (
                    <div key={s.sys} className="tl-item" onClick={() => toast('info', s.sys, s.records + ' · ' + s.last)}>
                      <div className="tl-dot" style={{ background: s.dot }} />
                      <div className="tl-info">
                        <div className="tl-title">{s.sys} <span style={{ color: 'var(--text3)', fontWeight: 400, fontSize: '.75rem' }}>via {s.ehr}</span></div>
                        <div className="tl-meta">{s.records} · {s.last}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* LABS */}
            {tab === 'labs' && (
              <div>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: '.68rem', color: 'var(--text3)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
                  Latest Results
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {LABS.map((l) => (
                    <div key={l.name} className="tl-item" onClick={() => toast('info', l.name, `${l.val} · Ref: ${l.ref} · ${l.date}`)}>
                      <div className="tl-dot" style={{ background: l.status === 'ok' ? '#10B981' : '#EF4444' }} />
                      <div className="tl-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <div className="tl-title">{l.name}</div>
                          <div className="tl-meta">Ref: {l.ref} · {l.date}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontFamily: 'var(--font-h)', fontWeight: 700, fontSize: '1rem' }}>{l.val}</div>
                          <span className={`badge ${l.status === 'ok' ? 'b-green' : 'b-red'}`}>{l.lbl}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* MEDICATIONS */}
            {tab === 'medications' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {MEDS.map((m) => (
                  <div key={m.name} className="tl-item" style={{ justifyContent: 'space-between', alignItems: 'center' }}
                    onClick={() => m.status === 'AUTH REQUIRED' ? setTab('priorauth') : toast('info', m.name, m.filled)}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div className="tl-dot" style={{ background: m.dot }} />
                      <div>
                        <div className="tl-title">{m.name}</div>
                        <div className="tl-meta">{m.schedule} · {m.filled}</div>
                      </div>
                    </div>
                    <span className={`badge ${m.status === 'ACTIVE' ? 'b-green' : m.status === 'AUTH REQUIRED' ? 'b-amber' : 'b-teal'}`}>
                      {m.status}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* PRIOR AUTH */}
            {tab === 'priorauth' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {PA_ITEMS.map((pa) => (
                  <div key={pa.drug} style={{ background: 'var(--bg3)', border: `1px solid ${pa.dot}33`, borderRadius: 'var(--r2)', padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '.88rem', marginBottom: '2px' }}>{pa.drug}</div>
                        <div style={{ fontSize: '.72rem', color: 'var(--text3)', fontFamily: 'var(--font-m)' }}>{pa.payer}</div>
                      </div>
                      <span className="badge" style={{ background: pa.dot + '22', color: pa.dot, border: `1px solid ${pa.dot}44` }}>
                        {pa.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '.78rem', color: 'var(--text2)' }}>{pa.sub}</div>
                    {pa.ai && (
                      <button className="btn btn-teal btn-sm" style={{ marginTop: '12px' }}
                        onClick={() => toast('success', 'AI Appeal Ready', 'NexusHealth has assembled a complete cross-system appeal package. 79% predicted win rate.')}>
                        🤖 View AI Appeal →
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* SHARE ACCESS */}
            {tab === 'share' && (
              <div>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: '.68rem', color: 'var(--text3)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: '16px' }}>
                  Authorized Access
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                  {[
                    { name: 'Dr. Michael Reynolds', role: 'Cardiologist · UCSF', access: 'Full records', revokable: true },
                    { name: 'Dr. Sarah Chen', role: 'Primary Care · Stanford', access: 'Full records', revokable: true },
                    { name: 'Humana Insurance', role: 'Payer · appeal review', access: 'Claims only', revokable: true },
                  ].map((a) => (
                    <div key={a.name} className="tl-item" style={{ justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '36px', height: '36px', background: 'var(--teal-dim)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal3)', fontWeight: 700, fontSize: '.85rem' }}>
                          {a.name[0]}
                        </div>
                        <div>
                          <div className="tl-title">{a.name}</div>
                          <div className="tl-meta">{a.role} · {a.access}</div>
                        </div>
                      </div>
                      {a.revokable && (
                        <button className="btn btn-ghost btn-sm"
                          onClick={() => toast('info', 'Access Revoked', `${a.name} can no longer access your records.`)}>
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button className="btn btn-teal" onClick={() => openModal('share-records')}>+ Share with New Provider</button>
              </div>
            )}

          </div>
        </div>

        {/* CTA for patients */}
        <div style={{ marginTop: '56px', textAlign: 'center' }}>
          <button className="btn btn-patient btn-lg" onClick={() => openModal('signup')}>
            Get Your Records Free →
          </button>
          <p style={{ fontSize: '.75rem', color: 'var(--text3)', marginTop: '12px' }}>
            Free via your hospital · No credit card · Available on iOS and Android
          </p>
        </div>
      </div>
    </div>
  );
}
