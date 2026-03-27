/**
 * Investor — NexusHealth investor materials page.
 *
 * Route: /investor
 *
 * Also embedded as the sec-investor section on the Home page.
 */

import React from 'react';

const INVESTOR_METRICS = [
  {
    label: 'Pilot ACV Pipeline',
    value: '$685K',
    body: 'Signed and near-term hospital revenue opportunity across the current 2026 pilot cohort.',
    progress: '74%',
  },
  {
    label: 'Oracle Cerner Wedge',
    value: '300+',
    body: 'Target hospitals unlocked after a single integration build, concentrated across 46 US states.',
    progress: '68%',
  },
  {
    label: 'Denial Recovery ROI',
    value: '2.6–5.8×',
    body: 'Conservative modeled hospital ROI range using current denial economics and pilot pricing.',
    progress: '81%',
  },
] as const;

const UNIT_ECONOMICS = [
  {
    variant: 'teal',
    label: 'Hospital Economics',
    summary: 'High-margin software revenue layered on top of sticky integration and claims workflows.',
    items: [
      { value: '$40K–$55K', label: 'Typical pilot fee' },
      { value: '$120K–$195K', label: 'Year 1 ACV range' },
      { value: '<12 mo', label: 'Expected payback period' },
      { value: '85%+', label: 'Projected gross margin' },
    ],
  },
  {
    variant: 'plain',
    label: 'Expansion Economics',
    summary: 'The initial Cerner wedge compounds through claims automation, records access, and payer workflows.',
    items: [
      { value: '$85K', label: 'One-time integration build' },
      { value: '5', label: 'Current flagship pilots' },
      { value: '46', label: 'States in initial TAM' },
      { value: '300+', label: 'Cerner hospitals unlocked' },
    ],
  },
] as const;

const COMP_ROWS = [
  { feature: 'Cross-EHR patient record graph', nexus: 'Yes', ehr: 'No', denial: 'Partial', notes: 'Most incumbents stay trapped inside a single health system.' },
  { feature: 'Denial appeal assembly', nexus: 'Yes', ehr: 'No', denial: 'Yes', notes: 'NexusHealth pairs record completeness with payer-specific denial workflows.' },
  { feature: 'Patient free tier distribution', nexus: 'Yes', ehr: 'Partial', denial: 'No', notes: 'Free patient adoption increases data completeness and lowers hospital CAC.' },
  { feature: 'Neutral infrastructure model', nexus: 'Yes', ehr: 'No', denial: 'Partial', notes: 'EHR vendors are structurally conflicted; point tools lack patient-side reach.' },
  { feature: 'Oracle Cerner beachhead', nexus: 'Yes', ehr: 'Yes', denial: 'Partial', notes: 'Nexus layers on top of Cerner instead of trying to replace it.' },
] as const;

const statusClass: Record<string, string> = {
  Yes: 'text-teal-3 font-semibold',
  Partial: 'text-gold-2',
  No: 'text-[#F87171]',
};

export default function Investor(): React.ReactElement {
  const openModal = (id: string) => window._openModal?.(id);

  return (
    <div className="ctr">
      <div className="lbl">Investors</div>
      <h2>Investor Materials</h2>
      <p className="mt-3 text-text-2">
        Download available now. Full NDA-protected data room sent within 24 hours.
      </p>

      <div className="mt-8">
        <button className="btn btn-ghost" onClick={() => openModal('investor-nda')}>
          Access Investor Materials →
        </button>
      </div>

      <div className="mt-12 grid grid-cols-3 gap-[18px] max-md:grid-cols-1">
        {INVESTOR_METRICS.map((metric) => (
          <div
            key={metric.label}
            className="rounded-card border border-border bg-bg-2 p-8 transition hover:-translate-y-1 hover:border-teal/20 hover:shadow-[0_8px_40px_rgba(0,0,0,0.5)]"
          >
            <div className="mb-3.5 font-mono-ui text-[0.67rem] uppercase tracking-[0.1em] text-teal-2">
              {metric.label}
            </div>
            <div className="mb-[7px] font-heading text-[2.6rem] font-extrabold tracking-[-0.04em]">
              {metric.value}
            </div>
            <p className="mb-[18px] text-[0.83rem] leading-[1.65] text-text-2">{metric.body}</p>
            <div className="h-[3px] overflow-hidden rounded-full bg-border">
              <div
                className="h-full rounded-full bg-linear-to-r from-teal to-teal-3"
                style={{ width: metric.progress }}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 max-md:grid-cols-1">
        {UNIT_ECONOMICS.map((box) => (
          <div
            key={box.label}
            className={`rounded-card border p-7 ${
              box.variant === 'teal' ? 'border-border bg-teal/6' : 'border-border bg-bg-2'
            }`}
          >
            <div className="font-heading text-[1.2rem] font-bold tracking-[-0.03em]">{box.label}</div>
            <p className="mt-2 text-[0.83rem] leading-[1.65] text-text-2">{box.summary}</p>

            <div className="mt-4 grid grid-cols-2 gap-[14px]">
              {box.items.map((item) => (
                <div key={item.label}>
                  <div className="font-heading text-[1.55rem] font-extrabold tracking-[-0.03em]">{item.value}</div>
                  <div className="mt-0.5 font-mono-ui text-[0.67rem] text-text-3">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10">
        <div className="mb-4 font-mono-ui text-[0.68rem] uppercase tracking-[0.1em] text-text-3">
          Competitive Positioning
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[700px] w-full border-collapse text-[0.78rem]">
            <thead>
              <tr>
                <th className="border border-border bg-bg-3 px-[14px] py-[10px] text-left font-mono-ui text-[0.65rem] font-bold uppercase tracking-[0.07em] text-text-3">
                  Capability
                </th>
                <th className="border border-teal/20 bg-teal/8 px-[14px] py-[10px] text-left font-mono-ui text-[0.65rem] font-bold uppercase tracking-[0.07em] text-teal-2">
                  NexusHealth
                </th>
                <th className="border border-border bg-bg-3 px-[14px] py-[10px] text-left font-mono-ui text-[0.65rem] font-bold uppercase tracking-[0.07em] text-text-3">
                  EHR Vendors
                </th>
                <th className="border border-border bg-bg-3 px-[14px] py-[10px] text-left font-mono-ui text-[0.65rem] font-bold uppercase tracking-[0.07em] text-text-3">
                  Denial Point Tools
                </th>
                <th className="border border-border bg-bg-3 px-[14px] py-[10px] text-left font-mono-ui text-[0.65rem] font-bold uppercase tracking-[0.07em] text-text-3">
                  Investor Read
                </th>
              </tr>
            </thead>
            <tbody>
              {COMP_ROWS.map((row, index) => (
                <tr key={row.feature}>
                  <td className={`border border-border px-[14px] py-[10px] font-semibold text-text ${index % 2 === 1 ? 'bg-white/[0.015]' : ''}`}>
                    {row.feature}
                  </td>
                  <td className={`border border-border bg-teal/[0.04] px-[14px] py-[10px] ${statusClass[row.nexus]}`}>
                    {row.nexus}
                  </td>
                  <td className={`border border-border px-[14px] py-[10px] ${statusClass[row.ehr]} ${index % 2 === 1 ? 'bg-white/[0.015]' : ''}`}>
                    {row.ehr}
                  </td>
                  <td className={`border border-border px-[14px] py-[10px] ${statusClass[row.denial]} ${index % 2 === 1 ? 'bg-white/[0.015]' : ''}`}>
                    {row.denial}
                  </td>
                  <td className={`border border-border px-[14px] py-[10px] text-text-2 ${index % 2 === 1 ? 'bg-white/[0.015]' : ''}`}>
                    {row.notes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 text-[0.78rem] text-text-2">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-teal-3" />
            Yes
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-gold-2" />
            Partial
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#F87171]" />
            No
          </span>
        </div>
      </div>
    </div>
  );
}
