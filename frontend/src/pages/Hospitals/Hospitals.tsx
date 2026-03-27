/**
 * Hospitals page - NexusHealth hospital command center
 * Route: /hospitals
 */
import React, { useState } from 'react';
import { cn } from '../../lib/utils';

type HospPanel = 'denial' | 'analytics' | 'claims' | 'cfo' | 'ehr' | 'fhir' | 'security' | 'patients' | 'settings';
type Trend = 'up' | 'down' | 'neutral';
type RiskLevel = 'high' | 'medium' | 'low';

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
  { v: '22→9%', l: 'Denial rate reduction', d: '↓ 58% improvement', trend: 'up' as Trend, accent: 'default' as const },
  { v: '$847K', l: 'Month 1 recovered', d: '↑ 79% appeal win rate', trend: 'up' as Trend, accent: 'default' as const },
  { v: '4 min', l: 'Avg appeal assembly', d: 'vs 14 hrs manual', trend: 'up' as Trend, accent: 'default' as const },
  { v: '3%', l: 'NexusHealth fee', d: 'success-fee model', trend: 'neutral' as Trend, accent: 'default' as const },
];

const DENIAL_ROWS = [
  { id: 'CLM-44821', payer: 'Humana', code: 'CO-50', proc: '93000 · ECG', amount: '$540', conf: 92, risk: 'high' as RiskLevel },
  { id: 'CLM-44819', payer: 'BlueCross', code: 'CO-4', proc: '99213 · E&M Visit', amount: '$185', conf: 87, risk: 'high' as RiskLevel },
  { id: 'CLM-44801', payer: 'Aetna', code: 'CO-50', proc: '27447 · Knee Replace', amount: '$28,400', conf: 79, risk: 'high' as RiskLevel },
  { id: 'CLM-44798', payer: 'Medicare', code: 'CO-97', proc: '93306 · Echo w/ Dop', amount: '$1,240', conf: 61, risk: 'medium' as RiskLevel },
  { id: 'CLM-44791', payer: 'Medicaid', code: 'CO-22', proc: '73721 · MRI Knee', amount: '$980', conf: 44, risk: 'low' as RiskLevel },
];

const PAYERS = [
  { name: 'Humana', rate: 26, bar: 90, risk: 'high' as RiskLevel },
  { name: 'BlueCross', rate: 19, bar: 65, risk: 'medium' as RiskLevel },
  { name: 'Aetna', rate: 22, bar: 75, risk: 'medium' as RiskLevel },
  { name: 'Medicare', rate: 14, bar: 48, risk: 'low' as RiskLevel },
  { name: 'United', rate: 24, bar: 82, risk: 'high' as RiskLevel },
];

const SIDEBAR_GROUPS = [
  { title: 'Revenue Recovery', items: NAV_ITEMS.slice(0, 4) },
  { title: 'Integration', items: NAV_ITEMS.slice(4, 7) },
  { title: 'Patient', items: NAV_ITEMS.slice(7) },
] as const;

const baseButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-[9px] px-4 py-2 text-[0.75rem] font-semibold transition duration-200';
const tealButtonClass =
  'bg-teal text-white shadow-[0_4px_20px_rgba(10,185,147,0.35)] hover:-translate-y-px hover:bg-teal-2 hover:shadow-[0_6px_28px_rgba(10,185,147,0.55)]';
const ghostButtonClass =
  'border border-border-2 bg-transparent text-text-2 hover:bg-bg-3 hover:text-text';
const hospitalButtonClass =
  'rounded-[14px] bg-linear-to-r from-hospital to-[#7C3AED] px-8 py-4 text-base font-semibold text-white shadow-[0_4px_20px_rgba(139,92,246,0.35)] transition hover:-translate-y-px hover:shadow-[0_6px_28px_rgba(139,92,246,0.55)]';

function panelTitle(title: string, subtitle?: string): React.ReactElement {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="text-[1.05rem] font-bold text-text">{title}</div>
        {subtitle ? (
          <div className="mt-1 font-mono-ui text-[0.72rem] text-text-3">{subtitle}</div>
        ) : null}
      </div>
    </div>
  );
}

function riskFillClass(risk: RiskLevel): string {
  switch (risk) {
    case 'high':
      return 'bg-linear-to-r from-teal to-teal-3';
    case 'medium':
      return 'bg-linear-to-r from-gold to-gold-2';
    case 'low':
      return 'bg-linear-to-r from-red to-[#F87171]';
  }
}

function trendTextClass(trend: Trend): string {
  switch (trend) {
    case 'up':
      return 'text-green';
    case 'down':
      return 'text-red';
    case 'neutral':
      return 'text-text-3';
  }
}

function AccentMetricCard({
  value,
  label,
  detail,
  trend = 'neutral',
  accentClass,
}: {
  value: string;
  label: string;
  detail?: string;
  trend?: Trend;
  accentClass?: string;
}): React.ReactElement {
  return (
    <div className="rounded-[9px] border border-border bg-bg-3 p-4">
      <div className={cn('font-heading mb-1 text-[1.65rem] font-extrabold tracking-[-0.03em]', accentClass)}>{value}</div>
      <div className="font-mono-ui text-[0.68rem] text-text-3">{label}</div>
      {detail ? <div className={cn('mt-2 text-[0.7rem] font-semibold', trendTextClass(trend))}>{detail}</div> : null}
    </div>
  );
}

function ProgressBar({
  value,
  risk,
  className,
}: {
  value: number;
  risk: RiskLevel;
  className?: string;
}): React.ReactElement {
  return (
    <div className={cn('h-1 overflow-hidden rounded-sm bg-border', className)}>
      <div className={cn('h-full rounded-sm', riskFillClass(risk))} style={{ width: `${value}%` }} />
    </div>
  );
}

function SidebarNavButton({
  active,
  icon,
  label,
  badge,
  onClick,
}: {
  active: boolean;
  icon: string;
  label: string;
  badge?: number;
  onClick: () => void;
}): React.ReactElement {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 border-l-2 px-[18px] py-[9px] text-left text-[0.84rem] text-text-2 transition',
        active
          ? 'border-hospital bg-[rgba(139,92,246,0.1)] text-hospital-2'
          : 'border-transparent hover:bg-[rgba(255,255,255,0.03)] hover:text-text'
      )}
    >
      <span>{icon}</span>
      <span>{label}</span>
      {badge ? (
        <span className="ml-auto rounded-full bg-red px-1.5 py-0.5 font-mono-ui text-[0.58rem] text-white">{badge}</span>
      ) : null}
    </button>
  );
}

export default function Hospitals(): React.ReactElement {
  const [panel, setPanel] = useState<HospPanel>('denial');
  const openModal = (id: string) => window._openModal?.(id);
  const toast = (type: string, title: string, msg: string) => window._toast?.(type, title, msg);

  return (
    <div id="sec-hospital" className="sec active">
      <div className="ctr">
        <div className="lbl rv">For Hospitals</div>
        <h2 className="rv">
          The hospital command center.
          <br />
          <span className="hospital-t">Every denied claim. Every dollar.</span>
        </h2>
        <p className="sub rv mt-3">
          AI-driven denial management. Real-time analytics. FHIR EHR integration.
          The CFO dashboard that makes the ROI impossible to ignore.
        </p>

        <div className="rv mt-10 overflow-hidden rounded-[14px] border border-border bg-bg-2 xl:grid xl:h-[580px] xl:grid-cols-[230px_1fr]">
          <aside className="hidden border-r border-border bg-bg-3 py-5 xl:flex xl:flex-col">
            <div className="mb-[18px] border-b border-border px-[18px] pb-[18px]">
              <div className="font-mono-ui text-[0.68rem] tracking-[0.08em] text-text-3">FISHER-TITUS</div>
              <div className="text-[0.88rem] text-text">NexusHealth Portal</div>
            </div>

            {SIDEBAR_GROUPS.map((group, index) => (
              <div key={group.title} className={cn(index > 0 && 'mt-2')}>
                <div className="mb-1.5 px-[18px] font-mono-ui text-[0.6rem] uppercase tracking-[0.12em] text-text-3">
                  {group.title}
                </div>
                {group.items.map((item) => (
                  <SidebarNavButton
                    key={item.id}
                    active={panel === item.id}
                    icon={item.icon}
                    label={item.label}
                    badge={item.badge}
                    onClick={() => setPanel(item.id)}
                  />
                ))}
              </div>
            ))}

            <div className="mt-auto px-[18px] pt-4">
              <div className="rounded-[9px] border border-[rgba(10,185,147,0.18)] bg-[rgba(10,185,147,0.08)] p-[14px]">
                <div className="font-heading text-[1.6rem] font-extrabold text-teal-3">$847K</div>
                <div className="mt-0.5 font-mono-ui text-[0.68rem] text-text-3">Month 1 recovered revenue</div>
              </div>
            </div>
          </aside>

          <div className="overflow-x-auto p-6">
            {panel === 'denial' && (
              <>
                <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="text-[1.05rem] font-bold text-text">Denial Management</div>
                    <div className="mt-1 font-mono-ui text-[0.72rem] text-text-3">47 active denials · AI analysis available</div>
                  </div>
                  <button
                    type="button"
                    className={cn(baseButtonClass, tealButtonClass)}
                    onClick={() => toast('success', 'Batch Analysis', 'AI is analyzing 47 denials in parallel. Estimated 4 minutes.')}
                  >
                    Analyze All
                  </button>
                </div>

                <div className="mb-4 flex flex-wrap items-center gap-3 rounded-[9px] border border-[rgba(239,68,68,0.25)] bg-linear-to-br from-[rgba(239,68,68,0.1)] to-[rgba(239,68,68,0.05)] px-[18px] py-[14px]">
                  <div className="shrink-0 text-[1.3rem]">🚨</div>
                  <div className="min-w-[220px] flex-1">
                    <div className="text-sm font-semibold text-[#FCA5A5]">High-Priority Denial Cluster</div>
                    <div className="text-[0.76rem] text-text-2">
                      12 Humana CO-50 denials this week. AI predicts 89% appeal success with complete cross-system patient records.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ml-auto rounded-[9px] border border-[rgba(239,68,68,0.35)] bg-[rgba(239,68,68,0.18)] px-4 py-2 text-[0.75rem] text-[#FCA5A5] transition hover:bg-[rgba(239,68,68,0.3)] max-md:w-full"
                    onClick={() => toast('info', 'Batch Appeal', 'Batch appeal package assembled for 12 Humana CO-50 denials.')}
                  >
                    Batch Appeal →
                  </button>
                </div>

                <div className="mb-5 grid gap-3 min-[481px]:grid-cols-2 xl:grid-cols-4">
                  {DASH_METRICS.map((metric) => (
                    <AccentMetricCard
                      key={metric.l}
                      value={metric.v}
                      label={metric.l}
                      detail={metric.d}
                      trend={metric.trend}
                    />
                  ))}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse">
                    <thead>
                      <tr>
                        {['Claim ID', 'Payer', 'Code', 'Procedure', 'Amount', 'AI Confidence', 'Action'].map((heading) => (
                          <th
                            key={heading}
                            className="border-b border-border bg-bg-2 px-3.5 py-2.5 text-left font-mono-ui text-[0.65rem] uppercase tracking-[0.09em] text-text-3"
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {DENIAL_ROWS.map((row) => (
                        <tr
                          key={row.id}
                          className="cursor-pointer hover:bg-[rgba(255,255,255,0.015)]"
                          onClick={() => toast('info', row.id, `${row.proc} · ${row.payer} · ${row.code}`)}
                        >
                          <td className="border-b border-border px-3.5 py-3 font-mono-ui text-[0.75rem] text-text-3">{row.id}</td>
                          <td className="border-b border-border px-3.5 py-3 text-[0.82rem]">{row.payer}</td>
                          <td className="border-b border-border px-3.5 py-3">
                            <span className="inline-flex items-center rounded-full border border-[rgba(239,68,68,0.2)] bg-[rgba(239,68,68,0.1)] px-2.5 py-1 font-mono-ui text-[0.68rem] text-[#FCA5A5]">
                              {row.code}
                            </span>
                          </td>
                          <td className="border-b border-border px-3.5 py-3 text-[0.8rem] text-text-2">{row.proc}</td>
                          <td className="border-b border-border px-3.5 py-3 font-mono-ui text-[0.82rem] font-bold">{row.amount}</td>
                          <td className="border-b border-border px-3.5 py-3">
                            <div className="flex items-center gap-2">
                              <ProgressBar value={row.conf} risk={row.risk} className="hidden w-[90px] min-[481px]:block" />
                              <span className="font-mono-ui text-[0.72rem] text-text-3">{row.conf}%</span>
                            </div>
                          </td>
                          <td className="border-b border-border px-3.5 py-3">
                            <button
                              type="button"
                              className={cn(baseButtonClass, tealButtonClass)}
                              onClick={(event) => {
                                event.stopPropagation();
                                toast('success', 'Appeal Ready', `AI appeal assembled for ${row.id}.`);
                              }}
                            >
                              Analyze
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {panel === 'analytics' && (
              <>
                {panelTitle('Revenue Analytics')}
                <div className="mb-5 grid gap-3 min-[481px]:grid-cols-2 xl:grid-cols-4">
                  <AccentMetricCard value="$9.2M" label="Annual denied revenue (est.)" accentClass="text-teal-3" />
                  <AccentMetricCard value="$847K" label="Recovered month 1" accentClass="text-green" />
                  <AccentMetricCard value="22→9%" label="Denial rate trajectory" accentClass="text-gold-2" />
                  <AccentMetricCard value="$3.2M" label="Projected Year 1 recovery" />
                </div>
                <div className="mb-3 font-mono-ui text-[0.68rem] uppercase tracking-[0.08em] text-text-3">
                  Denial Rate by Payer
                </div>
                <div className="flex flex-col gap-2">
                  {PAYERS.map((payer) => (
                    <div key={payer.name} className="flex items-center gap-3">
                      <span className="min-w-20 font-mono-ui text-[0.75rem] text-text-2">{payer.name}</span>
                      <ProgressBar value={payer.bar} risk={payer.risk} className="flex-1" />
                      <span className="min-w-8 text-right font-mono-ui text-[0.72rem] text-text-3">{payer.rate}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {panel === 'cfo' && (
              <>
                <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                  <div className="text-[1.05rem] font-bold text-text">CFO Dashboard</div>
                  <button
                    type="button"
                    className={cn(baseButtonClass, ghostButtonClass)}
                    onClick={() => toast('info', 'Exporting', 'Board-ready PDF generating...')}
                  >
                    Export PDF
                  </button>
                </div>
                <div className="mb-5 grid gap-3 min-[481px]:grid-cols-2 xl:grid-cols-3">
                  <AccentMetricCard value="2.6-3.8x" label="ROI on NexusHealth contract" detail="Payback in Q1" trend="up" accentClass="text-teal-3" />
                  <AccentMetricCard value="$847K" label="Revenue recovered month 1" detail="vs $0 pre-NexusHealth" trend="up" accentClass="text-green" />
                  <AccentMetricCard value="$120K" label="Annual contract value (ACV)" detail="Pilot fee credited 100%" trend="neutral" accentClass="text-gold-2" />
                </div>
                <div className="rounded-[9px] border border-[rgba(10,185,147,0.2)] bg-linear-to-br from-[rgba(10,185,147,0.08)] to-bg-3 p-5">
                  <div className="mb-2.5 font-mono-ui text-[0.7rem] text-teal-2">BOARD SUMMARY</div>
                  <p className="text-[0.85rem] leading-[1.8] text-text-2">
                    NexusHealth recovered $847,000 in denied claim revenue in Month 1 against a $40K pilot fee. The 22% baseline denial rate has dropped to 9.2%.
                    At full-year run rate, projected annual recovery is $3.2M against $120K ACV - a <strong className="text-teal-3">26.7x ROI</strong>.
                  </p>
                  <button
                    type="button"
                    className={cn(baseButtonClass, tealButtonClass, 'mt-3.5')}
                    onClick={() => openModal('demo-request')}
                  >
                    Schedule CFO Briefing →
                  </button>
                </div>
              </>
            )}

            {panel === 'ehr' && (
              <>
                {panelTitle('EHR Integration Status')}
                <div className="flex flex-col gap-2.5">
                  {[
                    { sys: 'Oracle Cerner Millennium', status: '✓ CONNECTED', badgeClass: 'border-[rgba(10,185,147,0.2)] bg-[rgba(10,185,147,0.12)] text-teal-2', detail: 'FHIR R4 · SMART on FHIR v2 · Live since Q1 2026' },
                    { sys: 'Epic MyChart', status: 'Q1 2027', badgeClass: 'border-[rgba(245,158,11,0.2)] bg-[rgba(245,158,11,0.1)] text-gold-2', detail: 'App Orchard submission in progress · Cohort 2' },
                    { sys: 'athenahealth', status: 'PLANNED', badgeClass: 'border-[rgba(139,92,246,0.2)] bg-[rgba(139,92,246,0.1)] text-hospital-2', detail: 'Roadmap Q3 2027 · FHIR R4 certified' },
                    { sys: 'MEDITECH Expanse', status: 'PLANNED', badgeClass: 'border-[rgba(139,92,246,0.2)] bg-[rgba(139,92,246,0.1)] text-hospital-2', detail: 'Roadmap Q4 2027 · CommonWell connected' },
                  ].map((entry) => (
                    <div key={entry.sys} className="flex flex-wrap items-center justify-between gap-4 rounded-[9px] border border-border bg-bg-3 px-[18px] py-[14px]">
                      <div>
                        <div className="text-[0.88rem] font-semibold">{entry.sys}</div>
                        <div className="mt-0.5 font-mono-ui text-[0.72rem] text-text-3">{entry.detail}</div>
                      </div>
                      <span className={cn('inline-flex items-center rounded-full border px-3 py-1 text-[0.7rem] font-medium', entry.badgeClass)}>
                        {entry.status}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {panel === 'fhir' && (
              <>
                {panelTitle('FHIR R4 API Console')}
                <div className="rounded-[9px] border border-border bg-bg p-4 font-mono-ui text-[0.78rem] leading-[1.8]">
                  <div className="text-text-3"># NexusHealth FHIR R4 Endpoint</div>
                  <div className="text-teal-2">Base URL: https://api.nexushealth.io/fhir/r4</div>
                  <div className="mt-2 text-text-3"># Patient full history</div>
                  <div><span className="text-gold-2">GET</span> <span className="text-teal-3">/Patient/{'{'}<span className="text-text">id</span>{'}'}/$everything</span></div>
                  <div className="mt-2 text-text-3"># Submit claim</div>
                  <div><span className="text-patient-2">POST</span> <span className="text-teal-3">/Claim</span></div>
                  <div className="mt-2 text-text-3"># Check denial response</div>
                  <div><span className="text-gold-2">GET</span> <span className="text-teal-3">/ClaimResponse?claim={'{'}<span className="text-text">id</span>{'}'}</span></div>
                </div>
                <div className="mt-3.5">
                  <button
                    type="button"
                    className={cn(baseButtonClass, tealButtonClass)}
                    onClick={() => toast('info', 'API Docs', 'Full API reference available to pilot hospitals.')}
                  >
                    View Full API Docs →
                  </button>
                </div>
              </>
            )}

            {panel === 'security' && (
              <>
                {panelTitle('Security & HIPAA Compliance')}
                {[
                  'HIPAA BAA signed',
                  'SOC 2 Type I certified',
                  'AES-256 encryption at rest',
                  'PHI audit logging active (§164.312(b))',
                  'Zero-knowledge architecture',
                  'Pen test complete (Q1 2026) - zero critical findings',
                ].map((label, index, rows) => (
                  <div
                    key={label}
                    className={cn(
                      'flex items-center gap-2.5 py-2.5',
                      index < rows.length - 1 && 'border-b border-border'
                    )}
                  >
                    <span className="font-bold text-green">✓</span>
                    <span className="text-[0.85rem] text-text-2">{label}</span>
                  </div>
                ))}
              </>
            )}

            {panel === 'patients' && (
              <>
                {panelTitle('Patient Activation')}
                <div className="mb-5 grid gap-3 min-[481px]:grid-cols-2 xl:grid-cols-4">
                  <AccentMetricCard value="1,240" label="Active patient accounts" detail="↑ 82 this week" trend="up" accentClass="text-teal-3" />
                  <AccentMetricCard value="68%" label="Activation rate" detail="vs 41% national avg" trend="up" />
                  <AccentMetricCard value="4.1x" label="Weekly opens" accentClass="text-gold-2" />
                  <AccentMetricCard value="$0" label="Patient CAC (included)" />
                </div>
                <div className="rounded-[9px] bg-bg-3 p-4">
                  <div className="text-[0.78rem] leading-[1.8] text-text-2">
                    NexusHealth patient app activation is included in your contract. Post-visit activation emails go out automatically via your EHR patient portal. Zero additional work from your team.
                  </div>
                  <button
                    type="button"
                    className={cn(baseButtonClass, ghostButtonClass, 'mt-3')}
                    onClick={() => toast('info', 'Activation Report', 'Full patient activation analytics available in the CFO dashboard.')}
                  >
                    Download Activation Report
                  </button>
                </div>
              </>
            )}

            {panel === 'settings' && (
              <>
                {panelTitle('Hospital Settings')}
                <div className="flex flex-col gap-3">
                  <div className="rounded-[9px] bg-bg-3 p-4">
                    <div className="mb-1 font-semibold">Fisher-Titus Medical Center</div>
                    <div className="font-mono-ui text-[0.75rem] text-text-3">Hospital ID: FISHER-TITUS · Norwalk, OH · 99-bed acute + SNF + ALF</div>
                  </div>
                  <button
                    type="button"
                    className={cn(baseButtonClass, ghostButtonClass, 'w-fit')}
                    onClick={() => openModal('demo-request')}
                  >
                    Contact Customer Success →
                  </button>
                </div>
              </>
            )}

            {panel === 'claims' && (
              <>
                <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                  <div className="text-[1.05rem] font-bold text-text">Claims Queue</div>
                  <button
                    type="button"
                    className={cn(baseButtonClass, tealButtonClass)}
                    onClick={() => toast('info', 'Full Claims Hub', 'Visit /v2/claims-hub for the full interactive claims management experience.')}
                  >
                    Open Full Claims Hub →
                  </button>
                </div>
                <p className="text-[0.85rem] leading-[1.7] text-text-2">
                  12 claims awaiting action. The full real-time claims hub with AI analysis, appeal assembly, and audit log is available at{' '}
                  <a href="/v2/claims-hub" className="text-teal-2">
                    /v2/claims-hub
                  </a>.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="mt-14 text-center">
          <button type="button" className={hospitalButtonClass} onClick={() => openModal('demo-request')}>
            Book Hospital Demo →
          </button>
          <p className="mt-3 text-[0.75rem] text-text-3">
            90-minute CFO walkthrough · Custom denial model included free · Pilot LOI target: 30 days
          </p>
        </div>
      </div>
    </div>
  );
}
