/**
 * PilotProgram page — NexusHealth 2026 pilot cohort
 * Route: /pilot-program
 */
import React from 'react';

const PILOTS = [
  {
    num: 'PILOT 01 · OHIO',
    name: 'Fisher-Titus Medical Center',
    loc: 'Norwalk, OH · 99-bed acute + SNF + ALF',
    denied: '$9.2M',
    denial: '~22%',
    fee: '$40K',
    acv: '$120K',
    roi: '2.6–3.8×',
    prob: 74,
    modal: 'pilot-1',
  },
  {
    num: 'PILOT 02 · MARYLAND',
    name: 'Luminis Health DCCMC',
    loc: 'Lanham, MD · 180-bed acute',
    denied: '$16.8M',
    denial: '~24%',
    fee: '$55K',
    acv: '$195K',
    roi: '2.9–5.8×',
    prob: 68,
    modal: 'pilot-2',
  },
  {
    num: 'PILOT 03 · CALIFORNIA',
    name: 'Pioneers Memorial Healthcare',
    loc: 'Brawley, CA · 107-bed rural',
    denied: '$10.5M',
    denial: '~27%',
    fee: '$35K',
    acv: '$120K',
    roi: '2.8–3.9×',
    prob: 61,
    modal: 'pilot-3',
  },
  {
    num: 'PILOT 04 · PENNSYLVANIA',
    name: 'OSS Health Orthopedics',
    loc: 'York, PA · 60-bed specialty + 4 ASCs',
    denied: '$12.2M',
    denial: '~19%',
    fee: '$48K',
    acv: '$180K',
    roi: '2.0–2.8×',
    prob: 66,
    modal: 'pilot-4',
  },
  {
    num: 'PILOT 05 · UTAH',
    name: 'Uintah Basin Healthcare',
    loc: 'Vernal, UT · 90-bed rural independent',
    denied: '$10.7M',
    denial: '~25%',
    fee: '$42K',
    acv: '$150K',
    roi: '2.1–3.0×',
    prob: 58,
    modal: 'pilot-5',
  },
] as const;

const PHASES = [
  {
    dot: 'rm-active',
    period: 'MONTH 1 — NOW',
    title: 'Phase 1A',
    items: ['Fisher-Titus first call', 'CIO warm lead (public)', 'LOI target: 30 days', '$40K pilot signed'],
  },
  {
    dot: 'rm-active',
    period: 'MONTH 1 — PARALLEL',
    title: 'Phase 1B',
    items: ['OSS Health outreach', 'CEO Troy Phillips: ROI focus', 'Ortho prior auth use case', '$48K pilot signed'],
  },
  {
    dot: 'rm-future',
    period: 'MONTH 2',
    title: 'Phase 2A',
    items: ['Luminis DCCMC (post-LOI)', 'Reference Fisher-Titus', 'MD GBR model urgency', '$55K pilot signed'],
  },
  {
    dot: 'rm-future',
    period: 'MONTH 2–3',
    title: 'Phase 2B',
    items: ['Uintah Basin outreach', 'Cross-state records use case', 'Workers comp differentiation', '$42K pilot signed'],
  },
  {
    dot: 'rm-future',
    period: 'MONTH 3–4',
    title: 'Phase 3A',
    items: ['Pioneers Memorial last', '2 case studies in hand', 'Medi-Cal model tuning', '$35K pilot signed'],
  },
] as const;

export default function PilotProgram(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-pilots" className="sec active">
      <div className="ctr">
        <div className="lbl rv">2026 Pilot Cohort</div>
        <h2 className="rv">
          5 hospitals. 1 Oracle Cerner
          <br />
          integration. <span className="teal-t">Launching now.</span>
        </h2>
        <p className="sub rv mb-2 mt-3">
          Selected for Oracle Cerner dissatisfaction, named C-suite access, and proven denial recovery economics.
          Every hospital clears 2.6–5.8× ROI on conservative estimates.
        </p>
        <div className="rv mb-0 mt-4">
          <span className="badge b-teal">
            One-time integration build ($85K) unlocks 300+ Oracle Cerner hospitals in 46 US states
          </span>
        </div>

        <div className="rv mt-12 grid grid-cols-5 gap-[14px] max-[1100px]:grid-cols-3 max-md:grid-cols-2 max-[480px]:grid-cols-1">
          {PILOTS.map((pilot) => (
            <button
              key={pilot.modal}
              type="button"
              className="group relative overflow-hidden rounded-card border border-border bg-bg-2 px-[18px] py-[22px] text-left transition hover:-translate-y-1 hover:border-teal/30"
              onClick={() => openModal(pilot.modal)}
            >
              <div className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-linear-to-r from-teal to-teal-3 transition group-hover:scale-x-100" />
              <div className="mb-2.5 font-mono-ui text-[0.62rem] tracking-[0.1em] text-teal-2">{pilot.num}</div>
              <div className="mb-[3px] font-heading text-[0.95rem] font-bold leading-tight tracking-[-0.01em]">
                {pilot.name}
              </div>
              <div className="mb-3.5 font-mono-ui text-[0.72rem] text-text-3">{pilot.loc}</div>

              <div className="mb-2.5 rounded-soft border border-teal/20 bg-[var(--teal-dim)] px-3 py-2.5">
                <div className="font-heading text-[1.3rem] font-extrabold text-teal-3">{pilot.denied}</div>
                <div className="font-mono-ui text-[0.65rem] text-text-3">Est. annual denied revenue</div>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-[0.72rem]">
                  <span className="font-mono-ui text-text-3">Denial rate</span>
                  <span className="font-semibold text-text">{pilot.denial}</span>
                </div>
                <div className="flex justify-between text-[0.72rem]">
                  <span className="font-mono-ui text-text-3">Pilot fee</span>
                  <span className="font-semibold text-gold-2">{pilot.fee}</span>
                </div>
                <div className="flex justify-between text-[0.72rem]">
                  <span className="font-mono-ui text-text-3">Full ACV</span>
                  <span className="font-semibold text-teal-2">{pilot.acv}</span>
                </div>
                <div className="flex justify-between text-[0.72rem]">
                  <span className="font-mono-ui text-text-3">Hospital ROI</span>
                  <span className="font-semibold text-gold-2">{pilot.roi}</span>
                </div>

                <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-teal to-teal-3 transition-[width] duration-[1200ms] ease-[cubic-bezier(.4,0,.2,1)]"
                    style={{ width: `${pilot.prob}%` }}
                  />
                </div>
                <div className="mt-1 text-right font-mono-ui text-[0.65rem] text-text-3">
                  {pilot.prob}% conversion probability
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="mt-16">
          <div className="lbl rv">Outreach Sequencing</div>
          <h2 className="rv mb-10">
            The B2B Flywheel —
            <br />
            <span className="teal-t">Phase by phase</span>
          </h2>
        </div>

        <div className="roadmap rv">
          {PHASES.map((phase) => (
            <div key={phase.title} className="rm-step">
              <div className={`rm-dot ${phase.dot}`}>{phase.dot === 'rm-active' ? '◉' : '○'}</div>
              <div className="rm-period">{phase.period}</div>
              <div className="rm-title">{phase.title}</div>
              <ul className="rm-items">
                {phase.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <button className="btn btn-teal btn-lg" onClick={() => openModal('demo-request')}>
            Apply for Pilot Program →
          </button>
          <p className="mt-3 text-[0.75rem] text-text-3">
            Q3 2026 cohort · Limited to 10–12 hospitals per quarter · Pilot fee credited 100% to Year 1 ACV
          </p>
        </div>
      </div>
    </div>
  );
}
