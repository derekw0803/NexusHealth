/**
 * PilotProgram page — NexusHealth 2026 pilot cohort
 * Route: /pilot-program
 */
import React from 'react';

const PILOTS = [
  {
    num: 'PILOT 01 · OHIO', name: 'Fisher-Titus Medical Center',
    loc: 'Norwalk, OH · 99-bed acute + SNF + ALF',
    denied: '$9.2M', denial: '~22%', fee: '$40K', acv: '$120K', roi: '2.6–3.8×', prob: 74,
    modal: 'pilot-1',
  },
  {
    num: 'PILOT 02 · MARYLAND', name: 'Luminis Health DCCMC',
    loc: 'Lanham, MD · 180-bed acute',
    denied: '$16.8M', denial: '~24%', fee: '$55K', acv: '$195K', roi: '2.9–5.8×', prob: 68,
    modal: 'pilot-2',
  },
  {
    num: 'PILOT 03 · CALIFORNIA', name: 'Pioneers Memorial Healthcare',
    loc: 'Brawley, CA · 107-bed rural',
    denied: '$10.5M', denial: '~27%', fee: '$35K', acv: '$120K', roi: '2.8–3.9×', prob: 61,
    modal: 'pilot-3',
  },
  {
    num: 'PILOT 04 · PENNSYLVANIA', name: 'OSS Health Orthopedics',
    loc: 'York, PA · 60-bed specialty + 4 ASCs',
    denied: '$12.2M', denial: '~19%', fee: '$48K', acv: '$180K', roi: '2.0–2.8×', prob: 66,
    modal: 'pilot-4',
  },
  {
    num: 'PILOT 05 · UTAH', name: 'Uintah Basin Healthcare',
    loc: 'Vernal, UT · 90-bed rural independent',
    denied: '$10.7M', denial: '~25%', fee: '$42K', acv: '$150K', roi: '2.1–3.0×', prob: 58,
    modal: 'pilot-5',
  },
];

const PHASES = [
  { dot: 'rm-active', period: 'MONTH 1 — NOW', title: 'Phase 1A', items: ['Fisher-Titus first call', 'CIO warm lead (public)', 'LOI target: 30 days', '$40K pilot signed'] },
  { dot: 'rm-active', period: 'MONTH 1 — PARALLEL', title: 'Phase 1B', items: ['OSS Health outreach', 'CEO Troy Phillips: ROI focus', 'Ortho prior auth use case', '$48K pilot signed'] },
  { dot: 'rm-future', period: 'MONTH 2', title: 'Phase 2A', items: ['Luminis DCCMC (post-LOI)', 'Reference Fisher-Titus', 'MD GBR model urgency', '$55K pilot signed'] },
  { dot: 'rm-future', period: 'MONTH 2–3', title: 'Phase 2B', items: ['Uintah Basin outreach', 'Cross-state records use case', 'Workers comp differentiation', '$42K pilot signed'] },
  { dot: 'rm-future', period: 'MONTH 3–4', title: 'Phase 3A', items: ['Pioneers Memorial last', '2 case studies in hand', 'Medi-Cal model tuning', '$35K pilot signed'] },
];

export default function PilotProgram(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-pilots" className="sec active">
      <div className="ctr">
        <div className="lbl rv">2026 Pilot Cohort</div>
        <h2 className="rv">
          5 hospitals. 1 Oracle Cerner<br />integration. <span className="teal-t">Launching now.</span>
        </h2>
        <p className="sub rv" style={{ marginTop: '12px', marginBottom: '8px' }}>
          Selected for Oracle Cerner dissatisfaction, named C-suite access, and proven denial recovery economics.
          Every hospital clears 2.6–5.8× ROI on conservative estimates.
        </p>
        <div style={{ marginTop: '16px', marginBottom: 0 }} className="rv">
          <span className="badge b-teal">
            One-time integration build ($85K) unlocks 300+ Oracle Cerner hospitals in 46 US states
          </span>
        </div>

        {/* Pilot cards grid */}
        <div className="pilot-grid rv">
          {PILOTS.map((p) => (
            <div key={p.modal} className="pilot-card" onClick={() => openModal(p.modal)} style={{ cursor: 'pointer' }}>
              <div className="pilot-num">{p.num}</div>
              <div className="pilot-name">{p.name}</div>
              <div className="pilot-loc">{p.loc}</div>
              <div className="pilot-denied">
                <div className="pilot-denied-n">{p.denied}</div>
                <div className="pilot-denied-l">Est. annual denied revenue</div>
              </div>
              <div className="pilot-footer">
                <div className="pf-row"><span className="pf-label">Denial rate</span><span className="pf-val">{p.denial}</span></div>
                <div className="pf-row"><span className="pf-label">Pilot fee</span><span className="pf-val gold">{p.fee}</span></div>
                <div className="pf-row"><span className="pf-label">Full ACV</span><span className="pf-val teal">{p.acv}</span></div>
                <div className="pf-row"><span className="pf-label">Hospital ROI</span><span className="pf-val gold">{p.roi}</span></div>
                <div className="conv-bar">
                  <div className="conv-fill" style={{ width: `${p.prob}%` }} />
                </div>
                <div style={{ fontSize: '.65rem', color: 'var(--text3)', fontFamily: 'var(--font-m)', marginTop: '4px', textAlign: 'right' }}>
                  {p.prob}% conversion probability
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Outreach roadmap */}
        <div style={{ marginTop: '64px' }}>
          <div className="lbl rv">Outreach Sequencing</div>
          <h2 className="rv" style={{ marginBottom: '40px' }}>
            The B2B Flywheel —<br /><span className="teal-t">Phase by phase</span>
          </h2>
        </div>
        <div className="roadmap rv">
          {PHASES.map((ph) => (
            <div key={ph.title} className="rm-step">
              <div className={`rm-dot ${ph.dot}`}>{ph.dot === 'rm-active' ? '◉' : '○'}</div>
              <div className="rm-period">{ph.period}</div>
              <div className="rm-title">{ph.title}</div>
              <ul className="rm-items">
                {ph.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '56px', textAlign: 'center' }}>
          <button className="btn btn-teal btn-lg" onClick={() => openModal('demo-request')}>
            Apply for Pilot Program →
          </button>
          <p style={{ fontSize: '.75rem', color: 'var(--text3)', marginTop: '12px' }}>
            Q3 2026 cohort · Limited to 10–12 hospitals per quarter · Pilot fee credited 100% to Year 1 ACV
          </p>
        </div>
      </div>
    </div>
  );
}
