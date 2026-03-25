/**
 * GrowthAndRevenue page — NexusHealth financial model & roadmap
 * Route: /growth-and-revenue
 */
import React from 'react';

const MEGA_METRICS = [
  { n: '$89B', l: 'Annual US hospital claim denial leakage', d: 'AHA 2023 · CMS PEPPER' },
  { n: '22%', l: 'Average hospital denial rate vs 9% target', d: 'Waystar Denial Report 2023' },
  { n: '67%', l: 'Denied claims technically recoverable', d: 'Change Healthcare Index 2023' },
  { n: '37%', l: 'Industry appeal win rate vs our 79%', d: 'MGMA Benchmarking 2023' },
];

const SCENARIOS = [
  {
    cls: 'sc-bear', label: 'BEAR CASE', main: '$4.3M ARR', sub: '3 hospitals · 6 mo ramp · 28% churn',
    rows: [['Hospitals', '3'], ['Revenue/Hospital', '$101K'], ['Patient Premiums', '$380K'], ['Gross Margin', '64%']],
  },
  {
    cls: 'sc-base', label: 'BASE CASE', main: '$8.7M ARR', sub: '8 hospitals · 90-day ramp · 15% churn',
    rows: [['Hospitals', '8'], ['Revenue/Hospital', '$142K'], ['Patient Premiums', '$1.4M'], ['Gross Margin', '74%']],
  },
  {
    cls: 'sc-bull', label: 'BULL CASE', main: '$23.1M ARR', sub: '22 hospitals · day-30 ramp · 8% churn',
    rows: [['Hospitals', '22'], ['Revenue/Hospital', '$165K'], ['Patient Premiums', '$4.1M'], ['Gross Margin', '80%']],
  },
];

const ROAD_STEPS = [
  { dot: 'rm-done', period: 'Q1 2026 — DONE', title: 'FHIR Foundation', items: ['Oracle Cerner pilot build', 'Denial AI v1 (Claude Claude Haiku)', '5 pilot hospitals scoped', 'SOC 2 Type I complete'] },
  { dot: 'rm-active', period: 'Q2–Q3 2026 — NOW', title: 'Pilot → Contract', items: ['5 pilot LOIs signed', 'First $847K recovery event', 'Seed round close ($4M)', 'Epic integration scoped'] },
  { dot: 'rm-future', period: 'Q4 2026', title: 'Oracle Cerner Flywheel', items: ['20 Cerner hospitals', '$4.2M ARR run rate', 'Patient app 50K MAU', 'Series A process'] },
  { dot: 'rm-future', period: '2027', title: 'Multi-EHR Expansion', items: ['Epic integration live', '80 hospitals contracted', '$18M ARR', 'Medicare Advantage module'] },
  { dot: 'rm-future', period: '2028+', title: 'Market Leadership', items: ['300+ hospitals', '$60M ARR', 'Payer-side integration', 'Series B / growth'] },
];

const REV_BARS = [
  { lbl: 'Q2\'26', h: 4, cls: 'rb-gold', v: '$40K pilot' },
  { lbl: 'Q3\'26', h: 15, cls: 'rb-gold', v: '$180K' },
  { lbl: 'Q4\'26', h: 35, cls: 'rb-actual', v: '$420K' },
  { lbl: 'FY\'27', h: 72, cls: 'rb-actual', v: '$2.2M' },
  { lbl: 'FY\'28', h: 100, cls: 'rb-proj', v: '$8.5M' },
  { lbl: 'FY\'29', h: 100, cls: 'rb-proj', v: '$23M+' },
];

export default function GrowthAndRevenue(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div id="sec-growth" className="sec active">
      <div className="ctr">
        <div className="lbl rv">Growth &amp; Revenue</div>
        <h2 className="rv">
          The math is undeniable.<br /><span className="teal-t">$89B reason to act now.</span>
        </h2>
        <p className="sub rv" style={{ marginTop: '12px', marginBottom: '40px' }}>
          Oracle Cerner alone is 300+ hospitals. 2–4% denial-recovery share per hospital underwrites
          the entire business. Patient Premium is pure upside.
        </p>

        {/* Mega metrics */}
        <div className="mega-metrics rv">
          {MEGA_METRICS.map((m) => (
            <div key={m.n} className="mm">
              <div className="mm-n">{m.n}</div>
              <div className="mm-l">{m.l}</div>
              <div className="mm-d">{m.d}</div>
            </div>
          ))}
        </div>

        {/* Revenue chart */}
        <div className="rchart-wrap rv">
          <div className="rchart-top">
            <div>
              <div className="rchart-title">ARR Trajectory</div>
              <div className="rchart-sub">Quarterly to annual — pilot fees + hospital SaaS + patient premium</div>
            </div>
            <div className="rchart-legend">
              <div className="rcl-item"><div className="rcl-dot" style={{ background: 'var(--teal2)' }} />Contracted revenue</div>
              <div className="rcl-item"><div className="rcl-dot" style={{ background: 'rgba(10,185,147,.35)' }} />Projected</div>
              <div className="rcl-item"><div className="rcl-dot" style={{ background: 'var(--gold2)' }} />Pilot fees</div>
            </div>
          </div>
          <div id="rev-chart">
            {REV_BARS.map((b) => (
              <div key={b.lbl} className="rev-col">
                <div className={`rev-bar ${b.cls}`} style={{ height: `${b.h}%` }}>
                  <div className="rev-bar-val">{b.v}</div>
                </div>
                <div className="rev-bar-lbl">{b.lbl}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scenarios */}
        <div className="scenario-grid rv">
          {SCENARIOS.map((s) => (
            <div key={s.label} className={`scenario-card ${s.cls}`}>
              <div className="sc-label">{s.label}</div>
              <div className="sc-main">{s.main}</div>
              <div className="sc-sub">{s.sub}</div>
              <div className="sc-rows">
                {s.rows.map(([l, v]) => (
                  <div key={l} className="sc-row">
                    <span className="sc-row-l">{l}</span>
                    <span className="sc-row-v">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Roadmap */}
        <div style={{ marginTop: '64px' }}>
          <div className="lbl rv">Product &amp; Revenue Roadmap</div>
        </div>
        <div className="roadmap rv">
          {ROAD_STEPS.map((r) => (
            <div key={r.title} className="rm-step">
              <div className={`rm-dot ${r.dot}`}>{r.dot === 'rm-done' ? '✓' : r.dot === 'rm-active' ? '◉' : '○'}</div>
              <div className="rm-period">{r.period}</div>
              <div className="rm-title">{r.title}</div>
              <ul className="rm-items">
                {r.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '56px', textAlign: 'center' }}>
          <button className="btn btn-teal btn-lg" onClick={() => openModal('investor-nda')}>
            Request Investor Materials →
          </button>
          <p style={{ fontSize: '.75rem', color: 'var(--text3)', marginTop: '12px' }}>
            Seed round · $4M · Q2 2026 · investors@nexushealth.io
          </p>
        </div>
      </div>
    </div>
  );
}
