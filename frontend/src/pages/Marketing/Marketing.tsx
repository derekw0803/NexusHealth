/**
 * Marketing page — Brand guidelines, messaging, and outreach strategy
 * Route: /marketing
 */
import React, { useState } from 'react';

type MktTab = 'brand' | 'messaging' | 'patient' | 'hospital';

const TABS: { id: MktTab; label: string }[] = [
  { id: 'brand', label: 'Brand Guidelines' },
  { id: 'messaging', label: 'Messaging' },
  { id: 'patient', label: 'Patient Outreach' },
  { id: 'hospital', label: 'Hospital Outreach' },
];

const COLORS = [
  { hex: '#0AB993', name: 'NexusHealth Teal', token: '--teal' },
  { hex: '#0EA5E9', name: 'Patient Blue', token: '--patient' },
  { hex: '#8B5CF6', name: 'Hospital Purple', token: '--hospital' },
  { hex: '#F59E0B', name: 'Alert Gold', token: '--gold' },
];

const MESSAGES = [
  {
    lbl: 'ELEVATOR PITCH (15 SECONDS)',
    text: '"NexusHealth is the AI layer that connects patient records across every EHR — and the denial recovery engine that reduces hospital claim rejection rates from 22% to 9%, recovering millions in lost revenue."',
  },
  {
    lbl: 'FOR PATIENTS',
    text: '"See everything your doctors see. Get notified the moment a lab result arrives. If a prior auth is denied, we fight it for you using your complete cross-system history. Free, via your hospital."',
  },
  {
    lbl: 'FOR HOSPITAL CFOs',
    text: '"Your hospital is writing off millions in recoverable denied revenue right now. NexusHealth\'s AI predicts denials before submission, assembles cross-system appeals in 4 minutes, and cuts your denial rate from 22% to 9% within 90 days — on a contract that pays for itself in the first quarter."',
  },
  {
    lbl: 'FOR INVESTORS',
    text: '"$89B in annual hospital denial leakage. Federally mandated infrastructure (FHIR R4) open since 2023. EHR vendors structurally unable to build the cross-system layer. Change Healthcare proved centralized architecture fails. NexusHealth is the neutral infrastructure that was legally, technically, and commercially impossible until right now."',
  },
];

const PATIENT_METRICS = [
  { v: '4.1×', l: 'Weekly opens' },
  { v: '0.3×', l: 'Industry avg', dim: true },
  { v: '84%', l: '6-month retention' },
  { v: '11%', l: 'Free → Premium conv.' },
];

const HOSPITAL_ICP = [
  'Oracle Cerner Millennium/CommunityWorks users',
  '60–400 bed independent/community hospitals',
  'Denial rate 18%+ (vs 22% avg)',
  'Named C-suite (CEO/CFO/CIO accessible)',
  'Not Epic-captive',
  'Not already using a specialized denial management vendor',
];

const HOSPITAL_MOTION = [
  'Custom denial recovery model (free, 24h turnaround)',
  'CFO-first: ROI before product demo',
  'Pilot fee = commitment mechanism + revenue',
  '100% pilot credit toward Year 1 ACV',
  'Reference sell: use pilot hospitals as proof',
  'Target: 45-day sale-to-signed-LOI',
];

export default function Marketing(): React.ReactElement {
  const [tab, setTab] = useState<MktTab>('brand');
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-marketing" className="sec active">
      <div className="ctr">
        <div className="lbl rv">Marketing</div>
        <h2 className="rv">The NexusHealth<br /><span className="teal-t">brand &amp; messaging system</span></h2>
        <p className="sub rv mt-3 mb-10">
          Brand guidelines, messaging frameworks, and outreach templates for every stakeholder.
        </p>

        {/* Tabs */}
        <div className="rv mb-8 flex flex-wrap gap-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={[
                'rounded-[var(--r2)] px-[18px] py-[7px] font-body text-[0.82rem] font-medium transition',
                tab === t.id
                  ? 'bg-bg-4 text-text'
                  : 'bg-transparent text-text-2 hover:bg-bg-4 hover:text-text',
              ].join(' ')}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* BRAND */}
        {tab === 'brand' && (
          <>
            <div className="grid3 rv" style={{ gap: '20px' }}>
              {/* Colors */}
              <div className="card">
                <div style={{ fontFamily: 'var(--font-m)', fontSize: '.68rem', letterSpacing: '.1em', color: 'var(--text3)', marginBottom: '12px' }}>PRIMARY COLORS</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {COLORS.map((c) => (
                    <div key={c.hex} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: c.hex, flexShrink: 0 }} />
                      <div>
                        <div style={{ fontSize: '.85rem', fontWeight: 500 }}>{c.name}</div>
                        <div style={{ fontSize: '.72rem', color: 'var(--text3)', fontFamily: 'monospace' }}>{c.hex}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Typography */}
              <div className="card">
                <div style={{ fontFamily: 'var(--font-m)', fontSize: '.68rem', letterSpacing: '.1em', color: 'var(--text3)', marginBottom: '12px' }}>TYPOGRAPHY</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-h)', fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-.02em' }}>Syne</div>
                    <div style={{ fontSize: '.72rem', color: 'var(--text3)' }}>Display / Headline — font-h</div>
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-b)', fontSize: '1rem' }}>Instrument Sans</div>
                    <div style={{ fontSize: '.72rem', color: 'var(--text3)' }}>Body — font-b</div>
                  </div>
                  <div>
                    <div style={{ fontFamily: 'var(--font-m)', fontSize: '.9rem', fontWeight: 600, letterSpacing: '.04em' }}>JetBrains Mono</div>
                    <div style={{ fontSize: '.72rem', color: 'var(--text3)' }}>Data / Code — font-m</div>
                  </div>
                </div>
              </div>

              {/* Logo */}
              <div className="card" style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-m)', fontSize: '.68rem', letterSpacing: '.1em', color: 'var(--text3)', marginBottom: '16px', textAlign: 'left' }}>LOGO MARK</div>
                <div className="logo-hex" style={{ width: '64px', height: '64px', fontSize: '1.8rem', margin: '0 auto 14px' }}>⬡</div>
                <div style={{ fontFamily: 'var(--font-h)', fontWeight: 800, fontSize: '1.3rem', letterSpacing: '-.02em' }}>NexusHealth</div>
                <div style={{ fontSize: '.72rem', color: 'var(--text3)', marginTop: '6px' }}>Hexagon mark · Primary wordmark</div>
                <p style={{ fontSize: '.72rem', color: 'var(--text3)', lineHeight: 1.6, marginTop: '12px', textAlign: 'left' }}>
                  The ⬡ mark represents the interconnected node — each hospital, each patient, each EHR as a node in a unified health network.
                </p>
              </div>
            </div>

            {/* Voice & Tone */}
            <div style={{ marginTop: '32px' }}>
              <div className="lbl rv" style={{ marginBottom: '16px' }}>Voice &amp; Tone</div>
              <div className="grid2 rv" style={{ gap: '20px' }}>
                <div className="card">
                  <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px', color: 'var(--teal2)' }}>✓ NexusHealth IS</div>
                  <ul style={{ fontSize: '.85rem', color: 'var(--text2)', lineHeight: 2, listStyle: 'none', padding: 0 }}>
                    {['Precise and data-driven', 'Direct — we don\'t hedge the economics', 'Urgent — the cost of inaction is real', 'Confident but not arrogant', 'Patient-first in language', 'Technical when speaking to IT/CIOs'].map((v) => (
                      <li key={v}>• {v}</li>
                    ))}
                  </ul>
                </div>
                <div className="card">
                  <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px', color: 'var(--red)' }}>✗ NexusHealth IS NOT</div>
                  <ul style={{ fontSize: '.85rem', color: 'var(--text2)', lineHeight: 2, listStyle: 'none', padding: 0 }}>
                    {['Vague ("transforming healthcare")', 'Jargon-heavy without context', 'Overpromising on unproven metrics', 'Dismissive of complexity', 'Startup-cliché ("disruptive," "pivot")', 'Clinical — we are infrastructure, not care'].map((v) => (
                      <li key={v}>• {v}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </>
        )}

        {/* MESSAGING */}
        {tab === 'messaging' && (
          <div className="rv" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {MESSAGES.map((m) => (
              <div key={m.lbl} className="card">
                <div style={{ fontFamily: 'var(--font-m)', fontSize: '.68rem', letterSpacing: '.1em', color: 'var(--text3)', marginBottom: '10px' }}>{m.lbl}</div>
                <p style={{ fontSize: '.92rem', fontWeight: 500, lineHeight: 1.8, color: 'var(--text)' }}>{m.text}</p>
              </div>
            ))}
          </div>
        )}

        {/* PATIENT OUTREACH */}
        {tab === 'patient' && (
          <div className="grid2 rv" style={{ gap: '20px' }}>
            <div className="card">
              <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px' }}>Hospital Referral Program (Primary)</div>
              <ul style={{ fontSize: '.85rem', color: 'var(--text2)', lineHeight: 1.9, listStyle: 'none', padding: 0 }}>
                {[
                  'Hospital sends post-visit activation email',
                  'QR code in discharge paperwork',
                  'Patient portal widget / "Get NexusHealth" CTA',
                  'Zero CAC for hospital (included in contract)',
                  'Free account = zero patient friction',
                  'Target: 60% activation within 6 months',
                ].map((l) => <li key={l}>• {l}</li>)}
              </ul>
            </div>
            <div className="card">
              <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px' }}>Patient Retention Metrics</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {PATIENT_METRICS.map((m) => (
                  <div key={m.l} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg3)', padding: '10px 14px', borderRadius: '8px' }}>
                    <span style={{ fontSize: '.85rem', color: 'var(--text2)' }}>{m.l}</span>
                    <span style={{ color: m.dim ? 'var(--text3)' : 'var(--teal3)', fontWeight: m.dim ? 400 : 700, fontFamily: 'var(--font-m)' }}>{m.v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* HOSPITAL OUTREACH */}
        {tab === 'hospital' && (
          <>
            <div className="grid2 rv" style={{ gap: '20px' }}>
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px' }}>ICP — Ideal Customer Profile</div>
                <ul style={{ fontSize: '.85rem', color: 'var(--text2)', lineHeight: 1.9, listStyle: 'none', padding: 0 }}>
                  {HOSPITAL_ICP.map((l) => <li key={l}>• {l}</li>)}
                </ul>
              </div>
              <div className="card">
                <div style={{ fontWeight: 700, fontSize: '.9rem', marginBottom: '12px' }}>Sales Motion</div>
                <ul style={{ fontSize: '.85rem', color: 'var(--text2)', lineHeight: 1.9, listStyle: 'none', padding: 0 }}>
                  {HOSPITAL_MOTION.map((l) => <li key={l}>• {l}</li>)}
                </ul>
              </div>
            </div>
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
              <button className="btn btn-teal btn-lg" onClick={() => openModal('demo-request')}>Book a Strategy Call →</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
